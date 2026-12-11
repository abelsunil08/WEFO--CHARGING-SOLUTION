import { SystemAssumptions, WeatherMode } from '../data/assumptions';
import { clamp } from './validation';

export interface SolarGenerationOutput {
  dailySolarKwh: number;
  instantSolarKw: number;
  weatherFactor: number;
  effectivePeakSunHours: number;
  stationaryAvailableKwh: number;
  isRainyWithDiffuseSolar: boolean;
}

export function computeSolarGeneration(
  assumptions: SystemAssumptions,
  weather: WeatherMode,
  customWeatherFactor?: number,
  stationaryBatteryPct = 75
): SolarGenerationOutput {
  const weatherFactor = clamp(
    customWeatherFactor ?? assumptions.weatherSolarFactors[weather],
    0.05,
    1.0
  );
  const effectivePeakSunHours = assumptions.peakSunHoursBase * weatherFactor;
  const dailySolarKwh =
    assumptions.solarArrayPowerKw *
    assumptions.peakSunHoursBase *
    assumptions.solarPerformanceRatio *
    weatherFactor;

  const instantSolarKw =
    assumptions.solarArrayPowerKw * assumptions.solarPerformanceRatio * weatherFactor;

  const stationaryAvailableKwh =
    (clamp(stationaryBatteryPct, 10, 100) / 100) * assumptions.stationaryBatteryKwh;

  return {
    dailySolarKwh,
    instantSolarKw,
    weatherFactor,
    effectivePeakSunHours,
    stationaryAvailableKwh,
    isRainyWithDiffuseSolar: weather === 'light_rain' || weather === 'heavy_monsoon'
  };
}
