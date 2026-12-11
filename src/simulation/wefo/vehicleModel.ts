import { VEHICLE_ASSUMPTIONS, WeatherCondition, WEATHER_ASSUMPTIONS } from './assumptions';
import { calculateRegenEnergyKwh } from './regenerativeBraking';

export interface VehicleStepInput {
  speedMs: number;
  prevSpeedMs: number;
  gradeRatio: number;
  elevationDeltaM: number;
  dtSeconds: number;
  weather: WeatherCondition;
}

export interface VehicleStepOutput {
  tractionPowerKw: number;
  consumedKwh: number;
  lossesKwh: number;
  recoveredKwh: number;
  isRegenerating: boolean;
}

export function stepVehicleEnergy(input: VehicleStepInput): VehicleStepOutput {
  const { speedMs, prevSpeedMs, gradeRatio, elevationDeltaM, dtSeconds, weather } = input;
  if (dtSeconds <= 0) {
    return {
      tractionPowerKw: 0,
      consumedKwh: 0,
      lossesKwh: 0,
      recoveredKwh: 0,
      isRegenerating: false,
    };
  }

  const m = VEHICLE_ASSUMPTIONS.massKg;
  const g = VEHICLE_ASSUMPTIONS.gravity;
  const weatherCfg = WEATHER_ASSUMPTIONS[weather];

  // Longitudinal forces (N)
  const fRolling =
    m * g * VEHICLE_ASSUMPTIONS.rollingResistanceCoeff * weatherCfg.rollingResistanceMultiplier;
  const fAero = 0.5 * 1.225 * VEHICLE_ASSUMPTIONS.aerodynamicCdA * speedMs * speedMs;
  const fGrade = m * g * Math.sin(Math.atan(gradeRatio));
  const accel = (speedMs - prevSpeedMs) / dtSeconds;
  const fInertial = m * accel;

  const totalForceN = fRolling + fAero + fGrade + fInertial;
  const mechanicalPowerKw = (totalForceN * speedMs) / 1000;

  // Auxiliary load scales slightly in extreme weather (defogger/HVAC)
  const auxKw =
    VEHICLE_ASSUMPTIONS.baseAuxPowerKw * (weather === 'monsoon' ? 1.15 : weather === 'sunny' ? 1.1 : 1.0);

  if (mechanicalPowerKw >= 0) {
    const elecMotorKw = mechanicalPowerKw / VEHICLE_ASSUMPTIONS.drivetrainEfficiency;
    const totalDrawKw = elecMotorKw + auxKw;
    const consumedKwh = (totalDrawKw * dtSeconds) / 3600;
    const lossesKwh = ((elecMotorKw - mechanicalPowerKw) * dtSeconds) / 3600;
    return {
      tractionPowerKw: totalDrawKw,
      consumedKwh,
      lossesKwh: Math.max(0, lossesKwh),
      recoveredKwh: 0,
      isRegenerating: false,
    };
  } else {
    // Downhill / braking regenerative opportunity
    const brakingPowerKw = Math.abs(mechanicalPowerKw);
    const elevationDrop = elevationDeltaM < 0 ? Math.abs(elevationDeltaM) : 0;
    const recoveredKwh = calculateRegenEnergyKwh({
      elevationDropM: elevationDrop,
      decelerationPowerKw: elevationDrop === 0 ? brakingPowerKw : 0,
      dtSeconds,
    });
    const auxConsumedKwh = (auxKw * dtSeconds) / 3600;
    const lossesKwh = Math.max(0, (brakingPowerKw * dtSeconds) / 3600 - recoveredKwh);

    return {
      tractionPowerKw: -Math.min(VEHICLE_ASSUMPTIONS.maxRegenPowerKw, brakingPowerKw),
      consumedKwh: auxConsumedKwh,
      lossesKwh,
      recoveredKwh,
      isRegenerating: recoveredKwh > 0.0001,
    };
  }
}
