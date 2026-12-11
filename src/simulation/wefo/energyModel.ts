import { VEHICLE_ASSUMPTIONS, WeatherCondition, WEATHER_ASSUMPTIONS } from './assumptions';

/**
 * Computes wireless energy transferred while aligned over a charging pad.
 * E_wireless = P_received * time_seconds / 3600 (kWh)
 */
export function calculateWirelessEnergyKwh(
  receivedPowerKw: number,
  durationSeconds: number
): number {
  if (receivedPowerKw <= 0 || durationSeconds <= 0) return 0;
  return (receivedPowerKw * durationSeconds) / 3600;
}

/**
 * Computes solar PV energy generated over sunshine hours.
 * E_solar = P_solar * sunshine_hours * performance_ratio (kWh)
 */
export function calculateSolarGenerationKwh(
  solarPeakKw: number,
  sunshineHours: number,
  performanceRatio: number = VEHICLE_ASSUMPTIONS.solarPerformanceRatio,
  weather: WeatherCondition = 'sunny'
): number {
  if (solarPeakKw <= 0 || sunshineHours <= 0) return 0;
  const weatherFactor = WEATHER_ASSUMPTIONS[weather].solarAvailabilityFactor;
  return solarPeakKw * sunshineHours * performanceRatio * weatherFactor;
}

/**
 * Computes net energy balance:
 * E_final = E_initial + E_wireless + E_recovered - E_consumed - E_losses
 */
export function calculateEnergyBalanceKwh(params: {
  initialKwh: number;
  wirelessKwh: number;
  recoveredKwh: number;
  consumedKwh: number;
  lossesKwh: number;
  maxCapacityKwh?: number;
}): number {
  const raw =
    params.initialKwh +
    params.wirelessKwh +
    params.recoveredKwh -
    params.consumedKwh -
    params.lossesKwh;
  const cap = params.maxCapacityKwh ?? VEHICLE_ASSUMPTIONS.batteryCapacityKwh;
  return Math.max(0, Math.min(cap, raw));
}

export function clampPercentage(value: number): number {
  return Math.max(0, Math.min(100, value));
}
