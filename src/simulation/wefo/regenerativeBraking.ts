import { VEHICLE_ASSUMPTIONS } from './assumptions';

/**
 * Computes potential-energy-based regenerative braking recovery:
 * E_recovered = m * g * h * efficiency / (3.6 * 10^6)  [kWh]
 */
export function calculateRegenEnergyKwh(params: {
  massKg?: number;
  elevationDropM: number;
  efficiency?: number;
  decelerationPowerKw?: number;
  dtSeconds?: number;
}): number {
  const m = params.massKg ?? VEHICLE_ASSUMPTIONS.massKg;
  const g = VEHICLE_ASSUMPTIONS.gravity;
  const eff = params.efficiency ?? VEHICLE_ASSUMPTIONS.regenEfficiency;

  let potentialKwh = 0;
  if (params.elevationDropM > 0) {
    potentialKwh = (m * g * params.elevationDropM * eff) / 3.6e6;
  }

  let kineticKwh = 0;
  if (params.decelerationPowerKw && params.decelerationPowerKw > 0 && params.dtSeconds && params.dtSeconds > 0) {
    const cappedKw = Math.min(VEHICLE_ASSUMPTIONS.maxRegenPowerKw, params.decelerationPowerKw);
    kineticKwh = (cappedKw * eff * params.dtSeconds) / 3600;
  }

  return Math.max(0, potentialKwh + kineticKwh);
}
