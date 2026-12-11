import { VEHICLE_ASSUMPTIONS, WeatherCondition, WEATHER_ASSUMPTIONS } from './assumptions';
import { RouteStopConfig } from './routeConfig';
import { calculateSolarGenerationKwh, calculateWirelessEnergyKwh } from './energyModel';

export interface ChargingStepResult {
  receivedPowerKw: number;
  energyDeliveredKwh: number;
  lossKwh: number;
  toSupercapKwh: number;
  toBatteryKwh: number;
}

export function simulateWirelessChargingStep(params: {
  stop: RouteStopConfig | null;
  isAligned: boolean;
  dtSeconds: number;
  batteryKwh: number;
  supercapKwh: number;
  weather: WeatherCondition;
}): ChargingStepResult {
  const { stop, isAligned, dtSeconds, batteryKwh, supercapKwh, weather } = params;

  if (!stop || !stop.hasWirelessCharger || !isAligned || dtSeconds <= 0) {
    return {
      receivedPowerKw: 0,
      energyDeliveredKwh: 0,
      lossKwh: 0,
      toSupercapKwh: 0,
      toBatteryKwh: 0,
    };
  }

  const batteryHeadroom = Math.max(0, VEHICLE_ASSUMPTIONS.batteryCapacityKwh - batteryKwh);
  const supercapHeadroom = Math.max(0, VEHICLE_ASSUMPTIONS.supercapCapacityKwh - supercapKwh);

  if (batteryHeadroom <= 0.001 && supercapHeadroom <= 0.001) {
    return {
      receivedPowerKw: 0,
      energyDeliveredKwh: 0,
      lossKwh: 0,
      toSupercapKwh: 0,
      toBatteryKwh: 0,
    };
  }

  // Stationary storage + live solar array supply the ground coil smoothly even in monsoon
  const weatherFactor = WEATHER_ASSUMPTIONS[weather].solarAvailabilityFactor;
  const solarSupportFactor = 0.85 + 0.15 * weatherFactor;
  const transmittedKw = stop.maxChargerPowerKw * solarSupportFactor;
  const receivedPowerKw = transmittedKw * VEHICLE_ASSUMPTIONS.wirelessTransferEfficiency;

  const rawEnergyKwh = calculateWirelessEnergyKwh(receivedPowerKw, dtSeconds);
  const transmittedKwh = calculateWirelessEnergyKwh(transmittedKw, dtSeconds);

  const usableEnergyKwh = Math.min(rawEnergyKwh, batteryHeadroom + supercapHeadroom);
  const lossKwh = Math.max(0, transmittedKwh - usableEnergyKwh);

  // Prioritize supercapacitor first for fast high-C capture, overflow into main traction battery
  const toSupercapKwh = Math.min(supercapHeadroom, usableEnergyKwh * 0.45);
  const toBatteryKwh = Math.min(batteryHeadroom, usableEnergyKwh - toSupercapKwh);

  return {
    receivedPowerKw,
    energyDeliveredKwh: toSupercapKwh + toBatteryKwh,
    lossKwh,
    toSupercapKwh,
    toBatteryKwh,
  };
}

export function estimateStopSolarDailyKwh(
  stop: RouteStopConfig,
  weather: WeatherCondition
): number {
  if (!stop.hasSolarRoof || stop.solarArrayKw <= 0) return 0;
  const hours = WEATHER_ASSUMPTIONS[weather].sunshineHoursEquivalent;
  return calculateSolarGenerationKwh(
    stop.solarArrayKw,
    hours,
    VEHICLE_ASSUMPTIONS.solarPerformanceRatio,
    weather
  );
}
