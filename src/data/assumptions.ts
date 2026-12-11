export type WeatherMode = 'sunny' | 'cloudy' | 'light_rain' | 'heavy_monsoon';
export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface SystemAssumptions {
  emptyBusMassKg: number;
  avgPassengerMassKg: number;
  maxPassengers: number;
  frontalAreaM2: number;
  dragCoefficient: number;
  rollingResistanceCoeff: number;
  auxiliaryLoadKw: number;

  mainBatteryCapacityKwh: number;
  mainBatteryMinSocPct: number;
  mainBatteryMaxSocPct: number;
  mainBatteryChargeEff: number;
  mainBatteryDischargeEff: number;
  mainBatteryMaxChargeKw: number;
  mainBatteryMaxDischargeKw: number;

  supercapCapacityKwh: number;
  supercapMinSocPct: number;
  supercapMaxSocPct: number;
  supercapChargeEff: number;
  supercapDischargeEff: number;
  supercapMaxChargeKw: number;
  supercapMaxDischargeKw: number;

  drivetrainEff: number;
  regenRecoveryEff: number;
  maxRegenPowerKw: number;

  chargerNominalPowerKw: number;
  wirelessEfficiencyTarget: number;
  powerElectronicsEff: number;
  coilAirGapCmMin: number;
  coilAirGapCmMax: number;

  solarArrayPowerKw: number;
  peakSunHoursBase: number;
  solarPerformanceRatio: number;
  stationaryBatteryKwh: number;

  weatherSolarFactors: Record<WeatherMode, number>;
}

export const DEFAULT_ASSUMPTIONS: SystemAssumptions = {
  emptyBusMassKg: 12000,
  avgPassengerMassKg: 68,
  maxPassengers: 60,
  frontalAreaM2: 7.2,
  dragCoefficient: 0.65,
  rollingResistanceCoeff: 0.0085,
  auxiliaryLoadKw: 8.5,

  mainBatteryCapacityKwh: 180,
  mainBatteryMinSocPct: 15,
  mainBatteryMaxSocPct: 95,
  mainBatteryChargeEff: 0.94,
  mainBatteryDischargeEff: 0.94,
  mainBatteryMaxChargeKw: 120,
  mainBatteryMaxDischargeKw: 220,

  supercapCapacityKwh: 4.5,
  supercapMinSocPct: 10,
  supercapMaxSocPct: 98,
  supercapChargeEff: 0.97,
  supercapDischargeEff: 0.97,
  supercapMaxChargeKw: 280,
  supercapMaxDischargeKw: 300,

  drivetrainEff: 0.88,
  regenRecoveryEff: 0.62,
  maxRegenPowerKw: 180,

  chargerNominalPowerKw: 150,
  wirelessEfficiencyTarget: 0.88,
  powerElectronicsEff: 0.96,
  coilAirGapCmMin: 15,
  coilAirGapCmMax: 25,

  solarArrayPowerKw: 18,
  peakSunHoursBase: 4.8,
  solarPerformanceRatio: 0.78,
  stationaryBatteryKwh: 120,

  weatherSolarFactors: {
    sunny: 1.0,
    cloudy: 0.55,
    light_rain: 0.4,
    heavy_monsoon: 0.25
  }
};

export const ASSUMPTION_DISCLAIMERS = [
  'ALL VALUES ARE SIMULATED ESTIMATES — NOT FIELD MEASUREMENTS.',
  'Illustrative coil separation (15–25 cm) is an initial design assumption, not a universal industry specification.',
  'Wireless transfer efficiency (e.g., ~88–90% slider target) is an adjustable simulation assumption, not verified hardware performance.',
  'Weather generation factors (Sunny 100%, Cloudy 55%, Heavy Monsoon 25%) are configurable simulation assumptions, not measured Kerala weather telemetry.',
  'Planner weights (0.20, 0.15, 0.20, 0.25, 0.10, 0.10) are initial heuristic assumptions, not experimentally validated constants.'
];
