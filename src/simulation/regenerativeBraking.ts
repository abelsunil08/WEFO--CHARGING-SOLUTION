import { SystemAssumptions } from '../data/assumptions';
import { clamp } from './validation';

const GRAVITY = 9.81;
const AIR_DENSITY = 1.18;

export interface DownhillRegenInput {
  totalMassKg: number;
  elevationDropM: number;
  distanceKm: number;
  speedKmh: number;
  regenRecoveryEff: number;
  availableStorageHeadroomKwh: number;
}

export interface DownhillRegenResult {
  potentialEnergyJ: number;
  potentialEnergyKwh: number;
  rollingResistanceLossKwh: number;
  aeroDragLossKwh: number;
  grossRecoverableAtWheelKwh: number;
  electricalRecoveredBeforeStorageKwh: number;
  drivetrainAndConversionLossKwh: number;
  storedRecoveredKwh: number;
  unrecoveredOrSpilledKwh: number;
  averageRegenPowerKw: number;
  recoveryFractionOfPotential: number;
}

export function computeDownhillRegeneration(
  input: DownhillRegenInput,
  assumptions: SystemAssumptions
): DownhillRegenResult {
  const m = Math.max(1000, input.totalMassKg);
  const h = Math.max(0, input.elevationDropM);
  const distanceM = Math.max(1, input.distanceKm * 1000);
  const speedMs = clamp(input.speedKmh / 3.6, 2, 25);
  const travelTimeHours = input.distanceKm / Math.max(input.speedKmh, 5);

  const potentialEnergyJ = m * GRAVITY * h;
  const potentialEnergyKwh = potentialEnergyJ / 3_600_000;

  const slopeSin = clamp(h / distanceM, 0, 0.3);
  const cosTheta = Math.sqrt(Math.max(0, 1 - slopeSin * slopeSin));

  const rollingForceN = m * GRAVITY * assumptions.rollingResistanceCoeff * cosTheta;
  const aeroForceN =
    0.5 * AIR_DENSITY * assumptions.dragCoefficient * assumptions.frontalAreaM2 * speedMs * speedMs;

  const rollingResistanceLossKwh = (rollingForceN * distanceM) / 3_600_000;
  const aeroDragLossKwh = (aeroForceN * distanceM) / 3_600_000;

  const grossRecoverableAtWheelKwh = Math.max(
    0,
    potentialEnergyKwh - rollingResistanceLossKwh - aeroDragLossKwh
  );

  const formulaRecoveredKwh =
    (m * GRAVITY * h * clamp(input.regenRecoveryEff, 0.1, 0.85)) / 3_600_000;
  const maxByRegenPowerKwh = assumptions.maxRegenPowerKw * Math.max(travelTimeHours, 1 / 3600);

  const electricalRecoveredBeforeStorageKwh = Math.min(
    formulaRecoveredKwh,
    grossRecoverableAtWheelKwh * 0.92,
    maxByRegenPowerKwh
  );

  const drivetrainAndConversionLossKwh = Math.max(
    0,
    grossRecoverableAtWheelKwh - electricalRecoveredBeforeStorageKwh
  );

  const storedRecoveredKwh = Math.min(
    electricalRecoveredBeforeStorageKwh,
    Math.max(0, input.availableStorageHeadroomKwh)
  );

  const unrecoveredOrSpilledKwh = Math.max(0, potentialEnergyKwh - storedRecoveredKwh);
  const averageRegenPowerKw = travelTimeHours > 0 ? storedRecoveredKwh / travelTimeHours : 0;
  const recoveryFractionOfPotential =
    potentialEnergyKwh > 0 ? storedRecoveredKwh / potentialEnergyKwh : 0;

  return {
    potentialEnergyJ,
    potentialEnergyKwh,
    rollingResistanceLossKwh,
    aeroDragLossKwh,
    grossRecoverableAtWheelKwh,
    electricalRecoveredBeforeStorageKwh,
    drivetrainAndConversionLossKwh,
    storedRecoveredKwh,
    unrecoveredOrSpilledKwh,
    averageRegenPowerKw,
    recoveryFractionOfPotential
  };
}
