import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { VEHICLE_ASSUMPTIONS, WeatherCondition, WEATHER_ASSUMPTIONS } from '../../simulation/wefo/assumptions';
import { ROUTE_STOPS, RouteStopConfig, SIMULATED_CORRIDOR_KM } from '../../simulation/wefo/routeConfig';
import { ROUTE_CURVE_LENGTH_M, sampleRouteAt } from '../../simulation/wefo/routeModel';
import { stepVehicleEnergy } from '../../simulation/wefo/vehicleModel';
import { simulateWirelessChargingStep } from '../../simulation/wefo/chargingModel';
import { clampPercentage } from '../../simulation/wefo/energyModel';
import { CodeGavaBus } from '../bus/CodeGavaBus';
import { Terrain } from '../env/Terrain';
import { KeralaRoad } from '../env/KeralaRoad';
import { Vegetation } from '../env/Vegetation';
import { BusStop } from '../env/BusStop';
import { DwellProgressState } from '../env/StopPassengers';
import { Weather } from '../env/Weather';
import { EnergyFlow } from '../env/EnergyFlow';
import { CameraController, JourneyCameraMode } from './CameraController';
import { RoutePath } from './RoutePath';

export type JourneyRunState = 'idle' | 'running' | 'paused' | 'completed';

export interface JourneyTelemetry {
  runState: JourneyRunState;
  speedKmh: number;
  distanceKm: number;
  remainingKm: number;
  progressPct: number;
  currentStopName: string;
  phaseLabel: string;
  gradePct: number;
  batteryPct: number;
  supercapPct: number;
  wirelessEnergyKwh: number;
  regenEnergyKwh: number;
  consumedEnergyKwh: number;
  lossesKwh: number;
  isCharging: boolean;
  chargingPowerKw: number;
  dwellSecondsRemaining: number;
  activeStopHasCharger: boolean;
  isRegenerating: boolean;
}

interface AutomaticJourneySceneProps {
  runState: JourneyRunState;
  speedMultiplier: number;
  weather: WeatherCondition;
  cameraMode: JourneyCameraMode;
  resetToken: number;
  simplifiedVegetation?: boolean;
  cutawayMode?: boolean;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
  onTelemetry: (telemetry: JourneyTelemetry) => void;
  onJourneyComplete: () => void;
}

const _busPos = new THREE.Vector3();
const _busQuat = new THREE.Quaternion();
const _pitchQuat = new THREE.Quaternion();
const _rollQuat = new THREE.Quaternion();
const _leftVec = new THREE.Vector3();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);

export const AutomaticJourneyScene: React.FC<AutomaticJourneySceneProps> = ({
  runState,
  speedMultiplier,
  weather,
  cameraMode,
  resetToken,
  simplifiedVegetation = false,
  cutawayMode = false,
  selectedHotspotId = null,
  onSelectHotspot,
  onTelemetry,
  onJourneyComplete,
}) => {
  const busGroupRef = useRef<THREE.Group>(null);
  const busPositionRef = useRef(new THREE.Vector3());
  const busQuaternionRef = useRef(new THREE.Quaternion());
  const wheelRotRef = useRef(0);
  const steerAngleRef = useRef(0);
  const dwellProgressRef = useRef<DwellProgressState>({ stopId: null, progress: 0 });

  // Internal simulation state kept in ref to run smoothly at 60fps without React re-render churn
  const simRef = useRef({
    t: ROUTE_STOPS[0].t,
    speedMs: 0,
    prevSpeedMs: 0,
    batteryKwh: (VEHICLE_ASSUMPTIONS.initialBatteryPct / 100) * VEHICLE_ASSUMPTIONS.batteryCapacityKwh,
    supercapKwh:
      (VEHICLE_ASSUMPTIONS.initialSupercapPct / 100) * VEHICLE_ASSUMPTIONS.supercapCapacityKwh,
    wirelessKwh: 0,
    regenKwh: 0,
    consumedKwh: 0,
    lossesKwh: 0,
    nextStopIndex: 1,
    dwellingAtStop: null as RouteStopConfig | null,
    dwellTimer: 0,
    dwellTotal: 1,
    doorOpen: 0,
    pitch: 0,
    roll: 0,
    lastUiEmit: 0,
    prevElevation: sampleRouteAt(ROUTE_STOPS[0].t).position.y,
    completedNotified: false,
  });

  const [visualState, setVisualState] = useState({
    doorOpen: 0,
    isBraking: false,
    indicatorState: 'none' as 'none' | 'curb' | 'hazard',
    isCharging: false,
    activeStopId: null as string | null,
  });

  // Reset journey cleanly when user triggers RESTART
  useEffect(() => {
    const startT = ROUTE_STOPS[0].t;
    const startSample = sampleRouteAt(startT);
    const left = startSample.right.clone().negate();
    const startPos = startSample.position.clone().addScaledVector(left, -1.5);

    simRef.current = {
      t: startT,
      speedMs: 0,
      prevSpeedMs: 0,
      batteryKwh:
        (VEHICLE_ASSUMPTIONS.initialBatteryPct / 100) * VEHICLE_ASSUMPTIONS.batteryCapacityKwh,
      supercapKwh:
        (VEHICLE_ASSUMPTIONS.initialSupercapPct / 100) * VEHICLE_ASSUMPTIONS.supercapCapacityKwh,
      wirelessKwh: 0,
      regenKwh: 0,
      consumedKwh: 0,
      lossesKwh: 0,
      nextStopIndex: 1,
      dwellingAtStop: null,
      dwellTimer: 0,
      dwellTotal: 1,
      doorOpen: 0,
      pitch: 0,
      roll: 0,
      lastUiEmit: 0,
      prevElevation: startSample.position.y,
      completedNotified: false,
    };

    wheelRotRef.current = 0;
    steerAngleRef.current = 0;
    dwellProgressRef.current = { stopId: null, progress: 0 };
    busPositionRef.current.copy(startPos);
    busQuaternionRef.current.copy(startSample.quaternion);

    if (busGroupRef.current) {
      busGroupRef.current.position.copy(startPos);
      busGroupRef.current.quaternion.copy(startSample.quaternion);
    }

    setVisualState({
      doorOpen: 0,
      isBraking: false,
      indicatorState: 'none',
      isCharging: false,
      activeStopId: null,
    });

    onTelemetry({
      runState: 'idle',
      speedKmh: 0,
      distanceKm: 0,
      remainingKm: SIMULATED_CORRIDOR_KM,
      progressPct: 0,
      currentStopName: ROUTE_STOPS[0].name,
      phaseLabel: 'Ready at Valley Depot',
      gradePct: startSample.gradePercent,
      batteryPct: VEHICLE_ASSUMPTIONS.initialBatteryPct,
      supercapPct: VEHICLE_ASSUMPTIONS.initialSupercapPct,
      wirelessEnergyKwh: 0,
      regenEnergyKwh: 0,
      consumedEnergyKwh: 0,
      lossesKwh: 0,
      isCharging: false,
      chargingPowerKw: 0,
      dwellSecondsRemaining: 0,
      activeStopHasCharger: true,
      isRegenerating: false,
    });
  }, [resetToken, onTelemetry]);

  useFrame(({ clock }, rawDelta) => {
    const s = simRef.current;
    const dtVisual = Math.min(rawDelta, 0.05);
    const dtSim = runState === 'running' ? dtVisual * speedMultiplier : 0;

    const sample = sampleRouteAt(s.t);
    let isBraking = false;
    let indicatorState: 'none' | 'curb' | 'hazard' = 'none';
    let isChargingNow = false;
    let chargingKwNow = 0;
    let isRegenerating = false;
    let phaseLabel = 'Cruising Route';

    if (runState === 'running' && !s.completedNotified) {
      if (s.dwellingAtStop) {
        // Dwelling at bus stop: doors open, boarding + optional wireless charging
        s.speedMs = 0;
        s.prevSpeedMs = 0;
        const progress = THREE.MathUtils.clamp(
          1 - s.dwellTimer / Math.max(0.1, s.dwellTotal),
          0,
          1
        );
        dwellProgressRef.current = { stopId: s.dwellingAtStop.id, progress };
        s.doorOpen = progress < 0.93 ? 1 : 0;
        isBraking = true;
        indicatorState = 'hazard';

        const stop = s.dwellingAtStop;
        const chargeRes = simulateWirelessChargingStep({
          stop,
          isAligned: true,
          dtSeconds: dtSim,
          batteryKwh: s.batteryKwh,
          supercapKwh: s.supercapKwh,
          weather,
        });

        s.supercapKwh = Math.min(
          VEHICLE_ASSUMPTIONS.supercapCapacityKwh,
          s.supercapKwh + chargeRes.toSupercapKwh
        );
        s.batteryKwh = Math.min(
          VEHICLE_ASSUMPTIONS.batteryCapacityKwh,
          s.batteryKwh + chargeRes.toBatteryKwh
        );
        s.wirelessKwh += chargeRes.energyDeliveredKwh;
        s.lossesKwh += chargeRes.lossKwh;
        isChargingNow = stop.hasWirelessCharger && chargeRes.receivedPowerKw > 0.5;
        chargingKwNow = chargeRes.receivedPowerKw;
        phaseLabel = isChargingNow
          ? `Wireless Charging & Boarding at ${stop.name}`
          : `Passenger Boarding at ${stop.name}`;

        s.dwellTimer -= dtSim;
        if (s.dwellTimer <= 0) {
          s.doorOpen = 0;
          dwellProgressRef.current = { stopId: null, progress: 0 };
          if (s.nextStopIndex >= ROUTE_STOPS.length) {
            s.completedNotified = true;
            phaseLabel = 'Arrived at Destination';
            onJourneyComplete();
          } else {
            s.dwellingAtStop = null;
          }
        }
      } else {
        // Driving between stops
        const nextStop =
          s.nextStopIndex < ROUTE_STOPS.length ? ROUTE_STOPS[s.nextStopIndex] : null;
        const distToNextM = nextStop
          ? Math.max(0, (nextStop.t - s.t) * ROUTE_CURVE_LENGTH_M)
          : 999;

        // Target speed adapts realistically to curves, hill grade, and stop approach
        const curveLimit = Math.max(6.5, 13.5 - Math.abs(sample.curvature) * 180);
        const weatherLimit = weather === 'monsoon' ? 10.5 : 13.5;
        let targetSpeedMs = Math.min(curveLimit, weatherLimit);

        if (nextStop && distToNextM < 34) {
          indicatorState = 'curb';
          if (distToNextM < 24) {
            targetSpeedMs = Math.max(1.2, (distToNextM / 24) * 9.5);
            isBraking = true;
            phaseLabel = `Approaching ${nextStop.name}`;
          }
        } else if (sample.gradePercent > 3) {
          phaseLabel = 'Climbing Hill Grade';
        } else if (sample.gradePercent < -3) {
          phaseLabel = 'Downhill Regenerative Recovery';
        }

        s.prevSpeedMs = s.speedMs;
        const accelRate = targetSpeedMs > s.speedMs ? 2.4 : 4.2;
        s.speedMs = THREE.MathUtils.damp(s.speedMs, targetSpeedMs, accelRate, dtSim);

        const stepDistM = s.speedMs * dtSim;
        const nextT = Math.min(
          nextStop ? nextStop.t : ROUTE_STOPS[ROUTE_STOPS.length - 1].t,
          s.t + stepDistM / ROUTE_CURVE_LENGTH_M
        );

        const nextSample = sampleRouteAt(nextT);
        const elevDelta = nextSample.position.y - s.prevElevation;
        s.prevElevation = nextSample.position.y;

        // Wheel rotation strictly from distance travelled / wheel radius
        wheelRotRef.current += stepDistM / VEHICLE_ASSUMPTIONS.wheelRadiusM;

        // Energy simulation step (with scaled real-corridor distance equivalence for meaningful kWh)
        const energyScale = SIMULATED_CORRIDOR_KM / (ROUTE_CURVE_LENGTH_M / 1000);
        const energyStep = stepVehicleEnergy({
          speedMs: s.speedMs * 1.4,
          prevSpeedMs: s.prevSpeedMs * 1.4,
          gradeRatio: sample.gradeRatio,
          elevationDeltaM: elevDelta * energyScale,
          dtSeconds: dtSim * energyScale * 0.25,
          weather,
        });

        isRegenerating = energyStep.isRegenerating;
        s.consumedKwh += energyStep.consumedKwh;
        s.lossesKwh += energyStep.lossesKwh;
        s.regenKwh += energyStep.recoveredKwh;

        if (energyStep.recoveredKwh > 0) {
          // Route regen spikes into supercapacitor first, overflow into main battery
          const scRoom = VEHICLE_ASSUMPTIONS.supercapCapacityKwh - s.supercapKwh;
          const toSc = Math.min(scRoom, energyStep.recoveredKwh);
          s.supercapKwh += toSc;
          s.batteryKwh = Math.min(
            VEHICLE_ASSUMPTIONS.batteryCapacityKwh,
            s.batteryKwh + (energyStep.recoveredKwh - toSc)
          );
        } else {
          // Discharge supercapacitor during heavy hill climb traction, supplemented by battery
          const draw = energyStep.consumedKwh;
          const scShare = sample.gradePercent > 3 ? draw * 0.35 : draw * 0.12;
          const fromSc = Math.min(s.supercapKwh, scShare);
          s.supercapKwh -= fromSc;
          s.batteryKwh = Math.max(0, s.batteryKwh - (draw - fromSc));
        }

        // Gentle supercapacitor trickle balance from main battery when cruising flat
        if (s.supercapKwh < VEHICLE_ASSUMPTIONS.supercapCapacityKwh * 0.65 && s.batteryKwh > 20) {
          const rebalance = Math.min(0.015 * dtSim, s.batteryKwh * 0.01);
          s.batteryKwh -= rebalance;
          s.supercapKwh = Math.min(VEHICLE_ASSUMPTIONS.supercapCapacityKwh, s.supercapKwh + rebalance);
        }

        s.t = nextT;

        // Check stop arrival
        if (nextStop && Math.abs(nextStop.t - s.t) < 0.0012) {
          s.t = nextStop.t;
          s.speedMs = 0;
          s.dwellingAtStop = nextStop;
          const totalDwell =
            nextStop.baseDwellSeconds * WEATHER_ASSUMPTIONS[weather].dwellMultiplier;
          s.dwellTotal = totalDwell;
          s.dwellTimer = totalDwell;
          dwellProgressRef.current = { stopId: nextStop.id, progress: 0 };
          s.nextStopIndex += 1;
        }
      }
    } else if (runState === 'idle') {
      phaseLabel = 'Ready at Valley Depot';
    } else if (runState === 'paused') {
      phaseLabel = 'Simulation Paused';
      isBraking = true;
    } else if (runState === 'completed') {
      phaseLabel = 'Journey Completed at Highland Valley Hub';
      isBraking = true;
    }

    // Update Bus Transform flush on road door-curb lane (-1.5m along local left)
    const currentSample = sampleRouteAt(s.t);
    _leftVec.copy(currentSample.right).negate();
    _busPos.copy(currentSample.position).addScaledVector(_leftVec, -1.5);

    // Front-wheel steering proportional to signed road curvature
    const targetSteer = THREE.MathUtils.clamp(
      currentSample.curvature * VEHICLE_ASSUMPTIONS.wheelbaseM * 1.4,
      -0.42,
      0.42
    );
    steerAngleRef.current = THREE.MathUtils.damp(steerAngleRef.current, targetSteer, 8, dtVisual);

    // Controlled suspension body roll & pitch (subtle and realistic)
    const targetRoll = THREE.MathUtils.clamp(
      -currentSample.curvature * s.speedMs * s.speedMs * 0.008,
      -0.032,
      0.032
    );
    const targetPitch = isBraking ? 0.012 : s.speedMs > 2 ? -0.006 : 0;
    s.roll = THREE.MathUtils.damp(s.roll, targetRoll, 5, dtVisual);
    s.pitch = THREE.MathUtils.damp(s.pitch, targetPitch, 5, dtVisual);

    _pitchQuat.setFromAxisAngle(_axisX, s.pitch);
    _rollQuat.setFromAxisAngle(_axisZ, s.roll);
    _busQuat.copy(currentSample.quaternion).multiply(_pitchQuat).multiply(_rollQuat);

    busPositionRef.current.copy(_busPos);
    busQuaternionRef.current.copy(currentSample.quaternion);

    if (busGroupRef.current) {
      busGroupRef.current.position.copy(_busPos);
      busGroupRef.current.quaternion.copy(_busQuat);
    }

    // Throttle React telemetry & discrete lighting updates (~12Hz)
    const now = clock.getElapsedTime();
    if (now - s.lastUiEmit > 0.085) {
      s.lastUiEmit = now;

      const startT = ROUTE_STOPS[0].t;
      const endT = ROUTE_STOPS[ROUTE_STOPS.length - 1].t;
      const normProgress = THREE.MathUtils.clamp((s.t - startT) / (endT - startT), 0, 1);
      const distanceKm = normProgress * SIMULATED_CORRIDOR_KM;

      setVisualState((prev) => {
        const nextActiveId = s.dwellingAtStop?.id ?? null;
        if (
          prev.doorOpen === s.doorOpen &&
          prev.isBraking === isBraking &&
          prev.indicatorState === indicatorState &&
          prev.isCharging === isChargingNow &&
          prev.activeStopId === nextActiveId
        ) {
          return prev;
        }
        return {
          doorOpen: s.doorOpen,
          isBraking,
          indicatorState,
          isCharging: isChargingNow,
          activeStopId: nextActiveId,
        };
      });

      onTelemetry({
        runState,
        speedKmh: s.speedMs * 3.6 * 2.2, // Scaled to realistic hill-transit cruise speed (~0-48 km/h)
        distanceKm,
        remainingKm: Math.max(0, SIMULATED_CORRIDOR_KM - distanceKm),
        progressPct: normProgress * 100,
        currentStopName: s.dwellingAtStop
          ? s.dwellingAtStop.name
          : ROUTE_STOPS[Math.min(s.nextStopIndex, ROUTE_STOPS.length - 1)].name,
        phaseLabel,
        gradePct: currentSample.gradePercent,
        batteryPct: clampPercentage((s.batteryKwh / VEHICLE_ASSUMPTIONS.batteryCapacityKwh) * 100),
        supercapPct: clampPercentage((s.supercapKwh / VEHICLE_ASSUMPTIONS.supercapCapacityKwh) * 100),
        wirelessEnergyKwh: s.wirelessKwh,
        regenEnergyKwh: s.regenKwh,
        consumedEnergyKwh: s.consumedKwh,
        lossesKwh: s.lossesKwh,
        isCharging: isChargingNow,
        chargingPowerKw: chargingKwNow,
        dwellSecondsRemaining: Math.max(0, s.dwellTimer),
        activeStopHasCharger: Boolean(s.dwellingAtStop?.hasWirelessCharger),
        isRegenerating,
      });
    }
  });

  return (
    <>
      <Weather weather={weather} focusPointRef={busPositionRef} />
      <Terrain />
      <KeralaRoad weather={weather} />
      <Vegetation simplified={simplifiedVegetation} />
      <RoutePath visible={cameraMode === 'overhead' || cameraMode === 'wide'} />

      {ROUTE_STOPS.map((stop) => (
        <BusStop
          key={stop.id}
          stop={stop}
          isBusStoppedHere={visualState.activeStopId === stop.id}
          isChargingHere={visualState.activeStopId === stop.id && visualState.isCharging}
          dwellProgressRef={dwellProgressRef}
          resetToken={resetToken}
        />
      ))}

      <group ref={busGroupRef}>
        <CodeGavaBus
          wheelRotationRef={wheelRotRef}
          steerAngleRef={steerAngleRef}
          doorOpenAmount={visualState.doorOpen}
          cutawayMode={cutawayMode}
          wipersActive={weather === 'monsoon'}
          headlightsOn={weather === 'monsoon' || weather === 'cloudy' || runState === 'running'}
          isBraking={visualState.isBraking}
          indicatorState={visualState.indicatorState}
          isCharging={visualState.isCharging}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={onSelectHotspot}
        />
        <EnergyFlow active={visualState.isCharging} />
      </group>

      <CameraController
        busPositionRef={busPositionRef}
        busQuaternionRef={busQuaternionRef}
        cameraMode={cameraMode}
      />
    </>
  );
};
