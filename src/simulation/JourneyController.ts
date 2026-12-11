import { DEFAULT_ASSUMPTIONS, WeatherMode } from '../data/assumptions';
import { SAMPLE_STOPS, BusStopData } from '../data/sampleStops';
import { HybridStorageState } from './energyController';
import {
  buildAutoConservationReport,
  stepAutomaticEnergyTravel,
  stepAutomaticWirelessDwell
} from './EnergyManagementController';
import { CORRIDOR_UNITS_PER_KM, getTotalRouteKm, sampleRouteAtKm } from './RoutePath';
import { BUS_WHEEL_RADIUS_M } from '../three/bus/BusWheels';
import { EnergyConservationCheck } from './validation';

export type JourneyStage =
  | 'PREPARATION'
  | 'DEPARTING'
  | 'TRAVELLING'
  | 'APPROACHING_STOP'
  | 'BOARDING'
  | 'CHARGING'
  | 'COMPLETED';

export interface AutoTelemetryPoint {
  km: number;
  batterySocPct: number;
  supercapSocPct: number;
  elevationM: number;
  speedKmh: number;
}

export interface AutoJourneyState {
  stage: JourneyStage;
  isRunning: boolean;
  isPaused: boolean;
  simSpeedMultiplier: number;
  weather: WeatherMode;
  distanceKm: number;
  totalDistanceKm: number;
  speedKmh: number;
  passengerCount: number;
  vehicleMassKg: number;
  activeStop: BusStopData;
  nextStop: BusStopData;
  dwellDurationSec: number;
  dwellRemainingSec: number;
  isCharging: boolean;
  isRegenerating: boolean;
  isBraking: boolean;
  indicatorSide: 'right' | null;
  doorsOpenRatio: number;
  wheelAngleRad: number;
  steerAngleRad: number;
  pitchRad: number;
  rollRad: number;
  heaveM: number;
  gradientPct: number;
  elevationM: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  worldYawRad: number;
  storage: HybridStorageState;
  batterySocPct: number;
  supercapSocPct: number;
  initialTotalEnergyKwh: number;
  energyConsumedKwh: number;
  energyRecoveredKwh: number;
  wirelessEnergyReceivedKwh: number;
  totalLossesKwh: number;
  conservation: EnergyConservationCheck;
  statusMessage: string;
  telemetry: AutoTelemetryPoint[];
}

export function createInitialAutoJourneyState(weather: WeatherMode = 'cloudy'): AutoJourneyState {
  const initBatKwh = 0.78 * DEFAULT_ASSUMPTIONS.mainBatteryCapacityKwh;
  const initScKwh = 0.65 * DEFAULT_ASSUMPTIONS.supercapCapacityKwh;
  const initTotal = initBatKwh + initScKwh;
  const storage = { batteryKwh: initBatKwh, supercapKwh: initScKwh };
  const startSample = sampleRouteAtKm(0);
  const startStop = SAMPLE_STOPS[0];
  const nextStop = SAMPLE_STOPS[1] ?? startStop;
  const report = buildAutoConservationReport(initTotal, 0, 0, 0, 0, storage);

  return {
    stage: 'PREPARATION',
    isRunning: false,
    isPaused: false,
    simSpeedMultiplier: 2,
    weather,
    distanceKm: 0,
    totalDistanceKm: getTotalRouteKm(),
    speedKmh: 0,
    passengerCount: startStop.passengerCount,
    vehicleMassKg:
      DEFAULT_ASSUMPTIONS.emptyBusMassKg +
      startStop.passengerCount * DEFAULT_ASSUMPTIONS.avgPassengerMassKg,
    activeStop: startStop,
    nextStop,
    dwellDurationSec: startStop.boardingDurationSec,
    dwellRemainingSec: 0,
    isCharging: false,
    isRegenerating: false,
    isBraking: false,
    indicatorSide: null,
    doorsOpenRatio: 0,
    wheelAngleRad: 0,
    steerAngleRad: 0,
    pitchRad: -startSample.slopePitchRad,
    rollRad: 0,
    heaveM: 0,
    gradientPct: startSample.gradientPct,
    elevationM: startSample.elevationM,
    worldX: startSample.lanePos.x,
    worldY: startSample.lanePos.y,
    worldZ: startSample.lanePos.z,
    worldYawRad: startSample.yawRad,
    storage,
    batterySocPct: report.batterySocPct,
    supercapSocPct: report.supercapSocPct,
    initialTotalEnergyKwh: initTotal,
    energyConsumedKwh: 0,
    energyRecoveredKwh: 0,
    wirelessEnergyReceivedKwh: 0,
    totalLossesKwh: 0,
    conservation: report.conservation,
    statusMessage: `Ready at ${startStop.name}. Press START JOURNEY for autonomous route execution.`,
    telemetry: [
      {
        km: 0,
        batterySocPct: report.batterySocPct,
        supercapSocPct: report.supercapSocPct,
        elevationM: Math.round(startSample.elevationM),
        speedKmh: 0
      }
    ]
  };
}

/**
 * Advances the autonomous 8-stage electric bus journey using fixed-timestep physics substeps.
 * Computes exact road-following motion, curve speed adaptation, stop braking & alignment,
 * wheel rotation synced 1:1 with linear travel distance (ds / R), steering, suspension, and
 * full hybrid energy & WPT charging balance.
 */
export function advanceAutoJourney(
  prev: AutoJourneyState,
  realDeltaSec: number,
  nextTargetStopIdxRef: { current: number },
  wheelDistanceMRef: { current: number },
  lastTelemetryKmRef: { current: number },
  elapsedClockSec: number
): AutoJourneyState {
  if (!prev.isRunning || prev.isPaused || prev.stage === 'COMPLETED') {
    return prev;
  }

  // Clamp real frame delta so tab switches never cause unrealistic teleportation
  const clampedRealDt = Math.min(realDeltaSec, 0.05);
  const simDt = clampedRealDt * prev.simSpeedMultiplier;

  // Sub-step fixed physics at <= 0.05 s virtual slices
  const steps = Math.max(1, Math.min(8, Math.ceil(simDt / 0.04)));
  const dt = simDt / steps;

  let distanceKm = prev.distanceKm;
  let speedKmh = prev.speedKmh;
  let storage = { ...prev.storage };
  let energyConsumedKwh = prev.energyConsumedKwh;
  let energyRecoveredKwh = prev.energyRecoveredKwh;
  let wirelessEnergyReceivedKwh = prev.wirelessEnergyReceivedKwh;
  let totalLossesKwh = prev.totalLossesKwh;
  let dwellRemainingSec = prev.dwellRemainingSec;
  let dwellDurationSec = prev.dwellDurationSec;
  let passengerCount = prev.passengerCount;
  let activeStop = prev.activeStop;
  let stage: JourneyStage = prev.stage;
  let isCharging = false;
  let isRegenerating = false;
  let isBraking = false;
  let indicatorSide: 'right' | null = null;
  let doorsOpenRatio = prev.doorsOpenRatio;
  let statusMessage = prev.statusMessage;
  let steerAngleRad = prev.steerAngleRad;
  let pitchRad = prev.pitchRad;
  let rollRad = prev.rollRad;
  let heaveM = prev.heaveM;
  const telemetry = [...prev.telemetry];

  for (let s = 0; s < steps; s++) {
    const targetStop =
      SAMPLE_STOPS[Math.min(SAMPLE_STOPS.length - 1, nextTargetStopIdxRef.current)];

    // --- DWELL AT STOP (STAGE 5 BOARDING & STAGE 6 AUTOMATIC WIRELESS CHARGING) ---
    if (dwellRemainingSec > 0) {
      speedKmh = 0;
      const stepDwellSec = Math.min(dwellRemainingSec, dt * 3.0);
      dwellRemainingSec = Math.max(0, dwellRemainingSec - stepDwellSec);

      // Animate doors opening on arrival and closing before departure
      const progressDwell = 1 - dwellRemainingSec / Math.max(1, dwellDurationSec);
      doorsOpenRatio =
        progressDwell < 0.15
          ? progressDwell / 0.15
          : progressDwell > 0.85
          ? (1 - progressDwell) / 0.15
          : 1;

      indicatorSide = 'right';

      // Trigger automatic WPT charging strictly once doors settle & aligned over coil
      const wptStep = stepAutomaticWirelessDwell(
        storage,
        activeStop,
        prev.weather,
        stepDwellSec,
        DEFAULT_ASSUMPTIONS
      );
      storage = wptStep.nextStorage;
      wirelessEnergyReceivedKwh += wptStep.wirelessDeltaKwh;
      totalLossesKwh += wptStep.lossesDeltaKwh;
      isCharging = wptStep.isChargingActive;
      stage = isCharging ? 'CHARGING' : 'BOARDING';
      statusMessage = wptStep.statusNote;

      if (dwellRemainingSec <= 0.001) {
        dwellRemainingSec = 0;
        doorsOpenRatio = 0;
        isCharging = false;

        if (nextTargetStopIdxRef.current >= SAMPLE_STOPS.length - 1 && distanceKm >= prev.totalDistanceKm - 0.04) {
          stage = 'COMPLETED';
          statusMessage = `Completed route at ${activeStop.name}. Full conservation verified.`;
          break;
        }

        // Depart toward next stop
        nextTargetStopIdxRef.current = Math.min(
          SAMPLE_STOPS.length - 1,
          nextTargetStopIdxRef.current + 1
        );
        stage = 'DEPARTING';
        statusMessage = `Departing ${activeStop.name} toward ${SAMPLE_STOPS[nextTargetStopIdxRef.current].name}.`;
      }
      continue;
    }

    doorsOpenRatio = Math.max(0, doorsOpenRatio - dt * 2.5);

    // --- ROAD TRAVEL & APPROACHING STOP PHYSICS ---
    const sample = sampleRouteAtKm(distanceKm);
    const distToTargetKm = Math.max(0, targetStop.kmMarker - distanceKm);
    const distToTargetWorldM = distToTargetKm * CORRIDOR_UNITS_PER_KM;

    // Curve-aware & slope-aware automatic target speed (km/h)
    const curveFactor = Math.max(0.55, 1 - Math.abs(sample.curvatureRadPerM) * 4.5);
    const gradePenalty = sample.gradientPct > 4 ? 0.78 : sample.gradientPct < -4 ? 0.82 : 1.0;
    const cruiseTargetKmh = Math.max(24, 44 * curveFactor * gradePenalty);

    let desiredSpeedKmh = cruiseTargetKmh;
    const brakingWindowWorldM = 7.5; // Smooth visible stop deceleration zone in 3D world meters
    const stopApproachDistKm = brakingWindowWorldM / CORRIDOR_UNITS_PER_KM;

    if (distToTargetKm <= stopApproachDistKm) {
      stage = 'APPROACHING_STOP';
      indicatorSide = 'right';
      isBraking = true;
      const ratio = Math.max(0, distToTargetWorldM / brakingWindowWorldM);
      desiredSpeedKmh = Math.max(3.5, Math.sqrt(ratio) * cruiseTargetKmh);
    } else if (speedKmh < cruiseTargetKmh * 0.75) {
      stage = 'DEPARTING';
    } else {
      stage = 'TRAVELLING';
    }

    // Smooth acceleration (1.1 m/s^2 -> 4.0 km/h per s) and deceleration
    const prevSpeedKmh = speedKmh;
    const accelRateKmhPerS = stage === 'APPROACHING_STOP' ? 16 : 9.5;
    if (speedKmh < desiredSpeedKmh) {
      speedKmh = Math.min(desiredSpeedKmh, speedKmh + accelRateKmhPerS * dt);
    } else if (speedKmh > desiredSpeedKmh) {
      speedKmh = Math.max(desiredSpeedKmh, speedKmh - (stage === 'APPROACHING_STOP' ? 22 : 12) * dt);
      if (speedKmh - prevSpeedKmh < -0.1) isBraking = true;
    }

    // Exact 1:1 zero-slip linear advance on the 3D road spline (1 world unit = 1m)
    const realSpeedMs = speedKmh / 3.6;
    const dsWorldUnits = realSpeedMs * dt;
    const physicsKmStep = dsWorldUnits / CORRIDOR_UNITS_PER_KM;
    const stepStartKm = distanceKm;
    const candidateKm = stepStartKm + physicsKmStep;

    // Check arrival right onto stop coil bay center
    if (candidateKm >= targetStop.kmMarker) {
      const arrivalKmDelta = Math.max(0, targetStop.kmMarker - stepStartKm);
      wheelDistanceMRef.current += arrivalKmDelta * CORRIDOR_UNITS_PER_KM;
      distanceKm = targetStop.kmMarker;
      speedKmh = 0;
      activeStop = targetStop;
      passengerCount = targetStop.passengerCount;
      dwellDurationSec = targetStop.boardingDurationSec;
      dwellRemainingSec = targetStop.boardingDurationSec;
      isBraking = true;
      indicatorSide = 'right';
      stage = targetStop.isChargerEnabled ? 'CHARGING' : 'BOARDING';
      statusMessage = `Arrived at ${targetStop.name}. Boarding (${targetStop.passengerCount} pax)${
        targetStop.isChargerEnabled ? ' + Wireless Charging' : ''
      }.`;
      continue;
    }

    distanceKm = Math.min(prev.totalDistanceKm, candidateKm);
    const actualKmDelta = Math.max(0, distanceKm - stepStartKm);
    wheelDistanceMRef.current += actualKmDelta * CORRIDOR_UNITS_PER_KM;

    // Compute exact energy consumption & downhill regen over this distance step
    const stepResult = stepAutomaticEnergyTravel(
      storage,
      actualKmDelta,
      sample.gradientPct,
      speedKmh,
      passengerCount,
      prev.weather,
      actualKmDelta / Math.max(12, speedKmh)
    );
    storage = stepResult.nextStorage;
    energyConsumedKwh += stepResult.consumedDeltaKwh;
    energyRecoveredKwh += stepResult.recoveredDeltaKwh;
    totalLossesKwh += stepResult.lossesDeltaKwh;
    isRegenerating = stepResult.isRegenActive;
    if (stage === 'TRAVELLING' || stage === 'DEPARTING') {
      statusMessage = stepResult.statusNote;
    }

    // Smooth steering wheel, pitch, centrifugal roll & subtle damper heave
    const targetSteer = Math.max(-0.38, Math.min(0.38, sample.curvatureRadPerM * 5.2));
    steerAngleRad = steerAngleRad + (targetSteer - steerAngleRad) * Math.min(1, dt * 8);

    const dynamicDive = isBraking ? 0.012 : speedKmh > prevSpeedKmh + 0.05 ? -0.008 : 0;
    const targetPitch = -sample.slopePitchRad + dynamicDive;
    pitchRad = pitchRad + (targetPitch - pitchRad) * Math.min(1, dt * 7);

    const targetRoll = Math.max(-0.025, Math.min(0.025, -targetSteer * (speedKmh / 50) * 0.055));
    rollRad = rollRad + (targetRoll - rollRad) * Math.min(1, dt * 6);

    const roadWave =
      speedKmh > 1 ? Math.sin(elapsedClockSec * 9.5) * 0.006 * Math.min(1, speedKmh / 40) : 0;
    heaveM = roadWave;

    if (distanceKm - lastTelemetryKmRef.current >= 0.45) {
      lastTelemetryKmRef.current = distanceKm;
      const rep = buildAutoConservationReport(
        prev.initialTotalEnergyKwh,
        wirelessEnergyReceivedKwh,
        energyRecoveredKwh,
        energyConsumedKwh,
        totalLossesKwh,
        storage
      );
      telemetry.push({
        km: Number(distanceKm.toFixed(1)),
        batterySocPct: rep.batterySocPct,
        supercapSocPct: rep.supercapSocPct,
        elevationM: Math.round(sample.elevationM),
        speedKmh: Math.round(speedKmh)
      });
      if (telemetry.length > 90) telemetry.shift();
    }
  }

  const finalSample = sampleRouteAtKm(distanceKm);
  const finalReport = buildAutoConservationReport(
    prev.initialTotalEnergyKwh,
    wirelessEnergyReceivedKwh,
    energyRecoveredKwh,
    energyConsumedKwh,
    totalLossesKwh,
    storage
  );
  const nextStopObj =
    SAMPLE_STOPS[Math.min(SAMPLE_STOPS.length - 1, nextTargetStopIdxRef.current)];

  return {
    ...prev,
    stage,
    distanceKm,
    speedKmh,
    passengerCount,
    vehicleMassKg:
      DEFAULT_ASSUMPTIONS.emptyBusMassKg + passengerCount * DEFAULT_ASSUMPTIONS.avgPassengerMassKg,
    activeStop,
    nextStop: nextStopObj,
    dwellDurationSec,
    dwellRemainingSec,
    isCharging,
    isRegenerating,
    isBraking,
    indicatorSide,
    doorsOpenRatio,
    wheelAngleRad: wheelDistanceMRef.current / BUS_WHEEL_RADIUS_M,
    steerAngleRad,
    pitchRad: stage === 'BOARDING' || stage === 'CHARGING' || stage === 'COMPLETED' ? -finalSample.slopePitchRad : pitchRad,
    rollRad: stage === 'BOARDING' || stage === 'CHARGING' || stage === 'COMPLETED' ? 0 : rollRad,
    heaveM: speedKmh > 0.5 ? heaveM : 0,
    gradientPct: finalSample.gradientPct,
    elevationM: finalSample.elevationM,
    worldX: finalSample.lanePos.x,
    worldY: finalSample.lanePos.y,
    worldZ: finalSample.lanePos.z,
    worldYawRad: finalSample.yawRad,
    storage,
    batterySocPct: finalReport.batterySocPct,
    supercapSocPct: finalReport.supercapSocPct,
    energyConsumedKwh,
    energyRecoveredKwh,
    wirelessEnergyReceivedKwh,
    totalLossesKwh,
    conservation: finalReport.conservation,
    statusMessage,
    telemetry
  };
}
