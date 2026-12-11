import { useState, useEffect, useRef, useCallback } from 'react';
import { DEFAULT_ASSUMPTIONS, WeatherMode } from '../data/assumptions';
import { SAMPLE_STOPS, BusStopData } from '../data/sampleStops';
import { interpolateRoutePosition } from '../utils/calculations';
import { computeSegmentEnergyDemand } from '../simulation/energyModel';
import { computeDownhillRegeneration } from '../simulation/regenerativeBraking';
import { computeWirelessTransfer } from '../simulation/wirelessChargingModel';
import {
  DEFAULT_ALLOCATION_POLICY,
  HybridStorageState,
  allocatePropulsionLoad,
  allocateRegenEnergy,
  allocateWirelessEnergy
} from '../simulation/energyController';
import { computeSocPct } from '../simulation/batteryModel';
import { verifyEnergyConservation, EnergyConservationCheck } from '../simulation/validation';

export interface TelemetryPoint {
  km: number;
  batterySocPct: number;
  supercapSocPct: number;
  elevationM: number;
  powerKw: number;
}

export interface LiveSimulationState {
  isRunning: boolean;
  isPaused: boolean;
  isCompleted: boolean;
  isChargingAtStop: boolean;
  activeStopId: string | null;
  dwellRemainingSec: number;
  distanceKm: number;
  totalDistanceKm: number;
  speedKmh: number;
  gradientOverridePct: number | null;
  activeGradientPct: number;
  elevationM: number;
  passengerCount: number;
  weather: WeatherMode;
  simSpeedMultiplier: number;
  storage: HybridStorageState;
  batterySocPct: number;
  supercapSocPct: number;
  initialTotalEnergyKwh: number;
  energyConsumedKwh: number;
  energyRecoveredKwh: number;
  wirelessEnergyReceivedKwh: number;
  totalLossesKwh: number;
  currentLocationLabel: string;
  nextStopLabel: string;
  lastEventMessage: string;
  conservation: EnergyConservationCheck;
  telemetry: TelemetryPoint[];
}

export function useSimulation(initialEnabledStopIds?: string[]) {
  const totalDistanceKm = SAMPLE_STOPS[SAMPLE_STOPS.length - 1].kmMarker;
  const initialBatKwh = 0.78 * DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh;
  const initialScKwh = 0.65 * DEFAULT_ASSUMPTIONS.supercapCapacityKwh;
  const initialTotalEnergyKwh = initialBatKwh + initialScKwh;

  const [enabledStops, setEnabledStops] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    SAMPLE_STOPS.forEach((s) => {
      map[s.id] = initialEnabledStopIds
        ? initialEnabledStopIds.includes(s.id)
        : s.isChargerEnabled;
    });
    return map;
  });

  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [distanceKm, setDistanceKm] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(34);
  const [gradientOverridePct, setGradientOverridePct] = useState<number | null>(null);
  const [passengerCount, setPassengerCount] = useState(28);
  const [weather, setWeather] = useState<WeatherMode>('cloudy');
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState(2);

  const [storage, setStorage] = useState<HybridStorageState>({
    batteryKwh: initialBatKwh,
    supercapKwh: initialScKwh
  });

  const [energyConsumedKwh, setEnergyConsumedKwh] = useState(0);
  const [energyRecoveredKwh, setEnergyRecoveredKwh] = useState(0);
  const [wirelessEnergyReceivedKwh, setWirelessEnergyReceivedKwh] = useState(0);
  const [totalLossesKwh, setTotalLossesKwh] = useState(0);

  const [isChargingAtStop, setIsChargingAtStop] = useState(false);
  const [activeStopId, setActiveStopId] = useState<string | null>(SAMPLE_STOPS[0].id);
  const [dwellRemainingSec, setDwellRemainingSec] = useState(0);
  const [lastEventMessage, setLastEventMessage] = useState(
    'Ready at Stop 01 (Illustrative Demonstration Route). Press Start to simulate corridor energy flow.'
  );

  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([
    {
      km: 0,
      batterySocPct: computeSocPct(initialBatKwh, DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh),
      supercapSocPct: computeSocPct(initialScKwh, DEFAULT_ASSUMPTIONS.supercapCapacityKwh),
      elevationM: SAMPLE_STOPS[0].elevationM,
      powerKw: 0
    }
  ]);

  const visitedStopIdsRef = useRef<Set<string>>(new Set());

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    setIsCompleted(false);
    setDistanceKm(0);
    setStorage({ batteryKwh: initialBatKwh, supercapKwh: initialScKwh });
    setEnergyConsumedKwh(0);
    setEnergyRecoveredKwh(0);
    setWirelessEnergyReceivedKwh(0);
    setTotalLossesKwh(0);
    setIsChargingAtStop(false);
    setActiveStopId(SAMPLE_STOPS[0].id);
    setDwellRemainingSec(0);
    setGradientOverridePct(null);
    visitedStopIdsRef.current = new Set();
    setLastEventMessage('Simulation reset to Stop 01. Initial hybrid storage restored.');
    setTelemetry([
      {
        km: 0,
        batterySocPct: computeSocPct(initialBatKwh, DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh),
        supercapSocPct: computeSocPct(initialScKwh, DEFAULT_ASSUMPTIONS.supercapCapacityKwh),
        elevationM: SAMPLE_STOPS[0].elevationM,
        powerKw: 0
      }
    ]);
  }, [initialBatKwh, initialScKwh]);

  const start = useCallback(() => {
    if (isCompleted) reset();
    setIsRunning(true);
    setIsPaused(false);
  }, [isCompleted, reset]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => {
    if (isRunning) setIsPaused(false);
  }, [isRunning]);

  const toggleStopCharger = useCallback((stopId: string) => {
    setEnabledStops((prev) => ({ ...prev, [stopId]: !prev[stopId] }));
  }, []);

  useEffect(() => {
    if (!isRunning || isPaused || isCompleted) return;

    const timer = window.setInterval(() => {
      const tickHours = (0.25 * simSpeedMultiplier) / 3600;
      const stepKm = (speedKmh * 0.25 * simSpeedMultiplier) / 60;

      if (dwellRemainingSec > 0 && activeStopId) {
        const stopObj = SAMPLE_STOPS.find((s) => s.id === activeStopId) as BusStopData;
        const stepDwellSec = Math.min(dwellRemainingSec, 6 * simSpeedMultiplier);
        const dtH = stepDwellSec / 3600;
        const isEnabled = !!enabledStops[stopObj.id];
        const weatherFactor = DEFAULT_ASSUMPTIONS.weatherSolarFactors[weather];

        const wirelessRes = computeWirelessTransfer(
          {
            chargerPowerKw: DEFAULT_ASSUMPTIONS.chargerNominalPowerKw,
            wirelessEfficiency: DEFAULT_ASSUMPTIONS.wirelessEfficiencyTarget,
            powerElectronicsEff: DEFAULT_ASSUMPTIONS.powerElectronicsEff,
            availableDwellTimeSec: stopObj.boardingDurationSec,
            requestedChargingTimeSec: stepDwellSec,
            coilAirGapCm: 20,
            isAligned: true,
            isStopEnabled: isEnabled,
            stationaryAvailableKwh: stopObj.stationaryBatteryKwh * (0.5 + 0.5 * weatherFactor)
          },
          DEFAULT_ASSUMPTIONS
        );

        if (wirelessRes.active && wirelessRes.receivedEnergyKwh > 0) {
          const alloc = allocateWirelessEnergy(
            storage,
            wirelessRes.receivedEnergyKwh,
            dtH,
            DEFAULT_ALLOCATION_POLICY,
            DEFAULT_ASSUMPTIONS
          );
          setStorage(alloc.nextState);
          const wirelessInputAccepted =
            alloc.batteryAddedKwh + alloc.supercapAddedKwh + alloc.storageLossKwh;
          setWirelessEnergyReceivedKwh((prev) => prev + wirelessInputAccepted);
          setTotalLossesKwh((prev) => prev + alloc.storageLossKwh);
          setIsChargingAtStop(true);
          setLastEventMessage(
            `Charging at ${stopObj.name}: +${(alloc.batteryAddedKwh + alloc.supercapAddedKwh).toFixed(2)} kWh stored while passengers board.`
          );
        } else {
          setIsChargingAtStop(false);
          setLastEventMessage(
            `Boarding at ${stopObj.name} (charger disabled or selective bypass).`
          );
        }

        const nextDwell = Math.max(0, dwellRemainingSec - stepDwellSec);
        setDwellRemainingSec(nextDwell);
        if (nextDwell === 0) setIsChargingAtStop(false);
        return;
      }

      const nextKm = Math.min(totalDistanceKm, distanceKm + stepKm);
      const actualStepKm = nextKm - distanceKm;
      if (actualStepKm <= 0) {
        setIsCompleted(true);
        setIsRunning(false);
        setLastEventMessage('Simulated corridor completed. Inspect final energy conservation summary.');
        return;
      }

      const routePos = interpolateRoutePosition(SAMPLE_STOPS, nextKm);
      const effectiveGradient =
        gradientOverridePct !== null ? gradientOverridePct : routePos.gradientPct;

      const crossedStop = SAMPLE_STOPS.find(
        (s) =>
          s.kmMarker > 0 &&
          !visitedStopIdsRef.current.has(s.id) &&
          nextKm >= s.kmMarker - 0.05
      );

      if (crossedStop) {
        visitedStopIdsRef.current.add(crossedStop.id);
        setActiveStopId(crossedStop.id);
        setDwellRemainingSec(crossedStop.boardingDurationSec);
        setPassengerCount(crossedStop.passengerCount);
      }

      const seg = computeSegmentEnergyDemand(
        {
          distanceKm: actualStepKm,
          gradientPct: effectiveGradient,
          speedKmh,
          passengerCount,
          weather
        },
        DEFAULT_ASSUMPTIONS
      );

      let nextState = { ...storage };
      let stepConsumed = 0;
      let stepRecovered = 0;
      let stepLoss = 0;
      let netPowerKw = 0;

      if (seg.totalPropulsionDemandKwh > 0) {
        const propRes = allocatePropulsionLoad(
          nextState,
          seg.totalPropulsionDemandKwh,
          effectiveGradient > 4,
          Math.max(tickHours, seg.travelTimeHours),
          DEFAULT_ALLOCATION_POLICY,
          DEFAULT_ASSUMPTIONS
        );
        nextState = propRes.nextState;
        stepConsumed += propRes.batteryUsedKwh + propRes.supercapUsedKwh;
        stepLoss += propRes.storageLossKwh;
        netPowerKw -= seg.totalPropulsionDemandKwh / Math.max(seg.travelTimeHours, 0.001);
      }

      if (effectiveGradient < -1.0) {
        const dropM = Math.abs(actualStepKm * 1000 * (effectiveGradient / 100));
        const headroom =
          (DEFAULT_ASSUMPTIONS.supercapMaxSocPct / 100) * DEFAULT_ASSUMPTIONS.supercapCapacityKwh -
          nextState.supercapKwh +
          ((DEFAULT_ASSUMPTIONS.mainBatteryMaxSocPct / 100) *
            DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh -
            nextState.batteryKwh);

        const regenRes = computeDownhillRegeneration(
          {
            totalMassKg: seg.totalMassKg,
            elevationDropM: dropM,
            distanceKm: actualStepKm,
            speedKmh,
            regenRecoveryEff: DEFAULT_ASSUMPTIONS.regenRecoveryEff,
            availableStorageHeadroomKwh: headroom
          },
          DEFAULT_ASSUMPTIONS
        );

        if (regenRes.storedRecoveredKwh > 0) {
          const regenAlloc = allocateRegenEnergy(
            nextState,
            regenRes.storedRecoveredKwh,
            Math.max(tickHours, seg.travelTimeHours),
            DEFAULT_ALLOCATION_POLICY,
            DEFAULT_ASSUMPTIONS
          );
          nextState = regenAlloc.nextState;
          const regenInputAccepted =
            regenAlloc.batteryAddedKwh + regenAlloc.supercapAddedKwh + regenAlloc.storageLossKwh;
          stepRecovered += regenInputAccepted;
          stepLoss += regenAlloc.storageLossKwh;
          netPowerKw += regenRes.averageRegenPowerKw;
          setLastEventMessage(
            `Downhill regeneration (${effectiveGradient.toFixed(1)}%): recovered +${(regenAlloc.batteryAddedKwh + regenAlloc.supercapAddedKwh).toFixed(2)} kWh into hybrid storage.`
          );
        }
      } else {
        setLastEventMessage(
          effectiveGradient > 3
            ? `Climbing ${effectiveGradient.toFixed(1)}% grade toward ${routePos.nextStop.name} — supercapacitor assisting main battery.`
            : `Cruising toward ${routePos.nextStop.name} (${actualStepKm.toFixed(2)} km step).`
        );
      }

      setStorage(nextState);
      setDistanceKm(nextKm);
      setEnergyConsumedKwh((p) => p + stepConsumed);
      setEnergyRecoveredKwh((p) => p + stepRecovered);
      setTotalLossesKwh((p) => p + stepLoss);

      setTelemetry((prev) => [
        ...prev.slice(-90),
        {
          km: Number(nextKm.toFixed(2)),
          batterySocPct: computeSocPct(
            nextState.batteryKwh,
            DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh
          ),
          supercapSocPct: computeSocPct(
            nextState.supercapKwh,
            DEFAULT_ASSUMPTIONS.supercapCapacityKwh
          ),
          elevationM: Math.round(routePos.elevationM),
          powerKw: Number(netPowerKw.toFixed(1))
        }
      ]);

      if (nextKm >= totalDistanceKm) {
        setIsCompleted(true);
        setIsRunning(false);
        setLastEventMessage('Simulated route completed. Inspect final energy balance and conservation check.');
      }
    }, 350);

    return () => window.clearInterval(timer);
  }, [
    isRunning,
    isPaused,
    isCompleted,
    distanceKm,
    speedKmh,
    gradientOverridePct,
    passengerCount,
    weather,
    simSpeedMultiplier,
    dwellRemainingSec,
    activeStopId,
    enabledStops,
    storage,
    totalDistanceKm
  ]);

  const routePos = interpolateRoutePosition(SAMPLE_STOPS, distanceKm);
  const activeGradientPct =
    gradientOverridePct !== null ? gradientOverridePct : routePos.gradientPct;

  const actualFinalKwh = storage.batteryKwh + storage.supercapKwh;
  const conservation = verifyEnergyConservation(
    initialTotalEnergyKwh,
    wirelessEnergyReceivedKwh,
    energyRecoveredKwh,
    energyConsumedKwh,
    totalLossesKwh,
    actualFinalKwh,
    0.25
  );

  const state: LiveSimulationState = {
    isRunning,
    isPaused,
    isCompleted,
    isChargingAtStop,
    activeStopId,
    dwellRemainingSec,
    distanceKm,
    totalDistanceKm,
    speedKmh,
    gradientOverridePct,
    activeGradientPct,
    elevationM: routePos.elevationM,
    passengerCount,
    weather,
    simSpeedMultiplier,
    storage,
    batterySocPct: computeSocPct(storage.batteryKwh, DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh),
    supercapSocPct: computeSocPct(storage.supercapKwh, DEFAULT_ASSUMPTIONS.supercapCapacityKwh),
    initialTotalEnergyKwh,
    energyConsumedKwh,
    energyRecoveredKwh,
    wirelessEnergyReceivedKwh,
    totalLossesKwh,
    currentLocationLabel: routePos.currentStop.name,
    nextStopLabel: routePos.nextStop.name,
    lastEventMessage,
    conservation,
    telemetry
  };

  return {
    state,
    enabledStops,
    toggleStopCharger,
    start,
    pause,
    resume,
    reset,
    setSpeedKmh,
    setGradientOverridePct,
    setPassengerCount,
    setWeather,
    setSimSpeedMultiplier
  };
}
