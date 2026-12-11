import { DEFAULT_ASSUMPTIONS, SystemAssumptions, WeatherMode } from '../data/assumptions';
import { BusStopData } from '../data/sampleStops';
import { computeSegmentEnergyDemand } from './energyModel';
import { computeDownhillRegeneration } from './regenerativeBraking';
import { computeWirelessTransfer } from './wirelessChargingModel';
import {
  DEFAULT_ALLOCATION_POLICY,
  HybridStorageState,
  allocatePropulsionLoad,
  allocateRegenEnergy,
  allocateWirelessEnergy
} from './energyController';
import { verifyEnergyConservation, EnergyConservationCheck } from './validation';
import { computeSocPct } from './batteryModel';

export interface AutoEnergyStepResult {
  nextStorage: HybridStorageState;
  consumedDeltaKwh: number;
  recoveredDeltaKwh: number;
  wirelessDeltaKwh: number;
  lossesDeltaKwh: number;
  isChargingActive: boolean;
  isRegenActive: boolean;
  netPowerKw: number;
  statusNote: string;
}

/**
 * Automatic hybrid energy management step for the autonomous live journey.
 * Uses the exact same verified physics & conservation models without manual overrides.
 */
export function stepAutomaticEnergyTravel(
  storage: HybridStorageState,
  stepDistanceKm: number,
  gradientPct: number,
  speedKmh: number,
  passengerCount: number,
  weather: WeatherMode,
  dtHours: number,
  assumptions: SystemAssumptions = DEFAULT_ASSUMPTIONS
): AutoEnergyStepResult {
  if (stepDistanceKm <= 0 || dtHours <= 0) {
    return {
      nextStorage: storage,
      consumedDeltaKwh: 0,
      recoveredDeltaKwh: 0,
      wirelessDeltaKwh: 0,
      lossesDeltaKwh: 0,
      isChargingActive: false,
      isRegenActive: false,
      netPowerKw: 0,
      statusNote: 'Stationary standby'
    };
  }

  const demand = computeSegmentEnergyDemand(
    {
      distanceKm: stepDistanceKm,
      gradientPct,
      speedKmh: Math.max(8, speedKmh),
      passengerCount,
      weather
    },
    assumptions
  );

  let nextStorage = { ...storage };
  let consumedDeltaKwh = 0;
  let recoveredDeltaKwh = 0;
  let lossesDeltaKwh = 0;
  let isRegenActive = false;
  let netPowerKw = 0;
  let statusNote = 'Automatic route propulsion active.';

  if (demand.totalPropulsionDemandKwh > 0) {
    const propRes = allocatePropulsionLoad(
      nextStorage,
      demand.totalPropulsionDemandKwh,
      gradientPct > 3.5,
      Math.max(dtHours, demand.travelTimeHours),
      DEFAULT_ALLOCATION_POLICY,
      assumptions
    );
    nextStorage = propRes.nextState;
    consumedDeltaKwh += propRes.batteryUsedKwh + propRes.supercapUsedKwh;
    lossesDeltaKwh += propRes.storageLossKwh;
    netPowerKw -= demand.totalPropulsionDemandKwh / Math.max(dtHours, 1e-4);

    if (gradientPct > 3.5) {
      statusNote = `Uphill +${gradientPct.toFixed(1)}% climb: supercapacitor assisting main battery.`;
    }
  }

  if (gradientPct < -1.0) {
    const dropM = Math.abs(stepDistanceKm * 1000 * (gradientPct / 100));
    const batHeadroom =
      (assumptions.mainBatteryMaxSocPct / 100) * assumptions.mainBatteryCapacityKwh -
      nextStorage.batteryKwh;
    const scHeadroom =
      (assumptions.supercapMaxSocPct / 100) * assumptions.supercapCapacityKwh -
      nextStorage.supercapKwh;

    const regenRes = computeDownhillRegeneration(
      {
        totalMassKg: demand.totalMassKg,
        elevationDropM: dropM,
        distanceKm: stepDistanceKm,
        speedKmh: Math.max(10, speedKmh),
        regenRecoveryEff: assumptions.regenRecoveryEff,
        availableStorageHeadroomKwh: Math.max(0, batHeadroom + scHeadroom)
      },
      assumptions
    );

    if (regenRes.storedRecoveredKwh > 0) {
      const regenAlloc = allocateRegenEnergy(
        nextStorage,
        regenRes.storedRecoveredKwh,
        Math.max(dtHours, demand.travelTimeHours),
        DEFAULT_ALLOCATION_POLICY,
        assumptions
      );
      nextStorage = regenAlloc.nextState;
      const accepted =
        regenAlloc.batteryAddedKwh + regenAlloc.supercapAddedKwh + regenAlloc.storageLossKwh;
      recoveredDeltaKwh += accepted;
      lossesDeltaKwh += regenAlloc.storageLossKwh;
      isRegenActive = accepted > 0.0001;
      netPowerKw += regenRes.averageRegenPowerKw;
      statusNote = `Downhill ${gradientPct.toFixed(1)}%: regenerative motor charging supercapacitor.`;
    }
  }

  return {
    nextStorage,
    consumedDeltaKwh,
    recoveredDeltaKwh,
    wirelessDeltaKwh: 0,
    lossesDeltaKwh,
    isChargingActive: false,
    isRegenActive,
    netPowerKw,
    statusNote
  };
}

/**
 * Automatic resonant inductive wireless charging step performed strictly while stopped
 * and aligned over an enabled bus stop transmitter pad during passenger boarding dwell.
 */
export function stepAutomaticWirelessDwell(
  storage: HybridStorageState,
  stop: BusStopData,
  weather: WeatherMode,
  stepSec: number,
  assumptions: SystemAssumptions = DEFAULT_ASSUMPTIONS
): AutoEnergyStepResult {
  if (!stop.isChargerEnabled || stepSec <= 0) {
    return {
      nextStorage: storage,
      consumedDeltaKwh: 0,
      recoveredDeltaKwh: 0,
      wirelessDeltaKwh: 0,
      lossesDeltaKwh: 0,
      isChargingActive: false,
      isRegenActive: false,
      netPowerKw: 0,
      statusNote: `Boarding at ${stop.name} (non-charging stop).`
    };
  }

  const weatherFactor = assumptions.weatherSolarFactors[weather];
  const availableStationary = stop.stationaryBatteryKwh * (0.5 + 0.5 * weatherFactor);

  const wptRes = computeWirelessTransfer(
    {
      chargerPowerKw: assumptions.chargerNominalPowerKw,
      wirelessEfficiency: assumptions.wirelessEfficiencyTarget,
      powerElectronicsEff: assumptions.powerElectronicsEff,
      availableDwellTimeSec: stop.boardingDurationSec,
      requestedChargingTimeSec: stepSec,
      coilAirGapCm: 20,
      isAligned: true,
      isStopEnabled: stop.isChargerEnabled,
      stationaryAvailableKwh: availableStationary
    },
    assumptions
  );

  if (!wptRes.active || wptRes.receivedEnergyKwh <= 0) {
    return {
      nextStorage: storage,
      consumedDeltaKwh: 0,
      recoveredDeltaKwh: 0,
      wirelessDeltaKwh: 0,
      lossesDeltaKwh: 0,
      isChargingActive: false,
      isRegenActive: false,
      netPowerKw: 0,
      statusNote: `Boarding at ${stop.name} (storage buffer limit reached).`
    };
  }

  const alloc = allocateWirelessEnergy(
    storage,
    wptRes.receivedEnergyKwh,
    stepSec / 3600,
    DEFAULT_ALLOCATION_POLICY,
    assumptions
  );

  const wirelessInputAccepted =
    alloc.batteryAddedKwh + alloc.supercapAddedKwh + alloc.storageLossKwh;

  return {
    nextStorage: alloc.nextState,
    consumedDeltaKwh: 0,
    recoveredDeltaKwh: 0,
    wirelessDeltaKwh: wirelessInputAccepted,
    lossesDeltaKwh: alloc.storageLossKwh,
    isChargingActive: alloc.batteryAddedKwh + alloc.supercapAddedKwh > 0.0001,
    isRegenActive: false,
    netPowerKw: wptRes.receivedPowerKw,
    statusNote: `Aligned at ${stop.name}: wireless charging (${wptRes.receivedPowerKw.toFixed(0)} kW net) while passengers board.`
  };
}

export function buildAutoConservationReport(
  initialTotalEnergyKwh: number,
  wirelessKwh: number,
  recoveredKwh: number,
  consumedKwh: number,
  lossesKwh: number,
  storage: HybridStorageState,
  assumptions: SystemAssumptions = DEFAULT_ASSUMPTIONS
): {
  batterySocPct: number;
  supercapSocPct: number;
  conservation: EnergyConservationCheck;
} {
  return {
    batterySocPct: computeSocPct(storage.batteryKwh, assumptions.mainBatteryCapacityKwh),
    supercapSocPct: computeSocPct(storage.supercapKwh, assumptions.supercapCapacityKwh),
    conservation: verifyEnergyConservation(
      initialTotalEnergyKwh,
      wirelessKwh,
      recoveredKwh,
      consumedKwh,
      lossesKwh,
      storage.batteryKwh + storage.supercapKwh,
      0.25
    )
  };
}
