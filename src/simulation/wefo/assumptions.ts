export type WeatherCondition = 'sunny' | 'cloudy' | 'monsoon';

export interface WeatherAssumption {
  id: WeatherCondition;
  label: string;
  description: string;
  solarAvailabilityFactor: number; // 0-1 multiplier on peak solar
  sunshineHoursEquivalent: number;
  dwellMultiplier: number; // rain slows passenger boarding slightly
  rollingResistanceMultiplier: number; // standing water increases rolling drag
  rainIntensity: number; // 0-1 visual intensity
  roadRoughness: number; // PBR roughness (lower = wetter specular reflections)
  skyColor: string;
  fogColor: string;
  fogDensity: number;
  sunIntensity: number;
  ambientIntensity: number;
}

export const WEATHER_ASSUMPTIONS: Record<WeatherCondition, WeatherAssumption> = {
  sunny: {
    id: 'sunny',
    label: 'Sunny',
    description: 'Clear Western Ghats daylight with high solar PV output and dry asphalt.',
    solarAvailabilityFactor: 1.0,
    sunshineHoursEquivalent: 5.4,
    dwellMultiplier: 1.0,
    rollingResistanceMultiplier: 1.0,
    rainIntensity: 0,
    roadRoughness: 0.78,
    skyColor: '#9ec5e6',
    fogColor: '#b7d4e8',
    fogDensity: 0.0022,
    sunIntensity: 2.4,
    ambientIntensity: 0.75,
  },
  cloudy: {
    id: 'cloudy',
    label: 'Cloudy',
    description: 'Overcast hill canopy with diffuse irradiance and moderate solar generation.',
    solarAvailabilityFactor: 0.48,
    sunshineHoursEquivalent: 2.6,
    dwellMultiplier: 1.08,
    rollingResistanceMultiplier: 1.03,
    rainIntensity: 0,
    roadRoughness: 0.66,
    skyColor: '#7c8d99',
    fogColor: '#8d9ca6',
    fogDensity: 0.0042,
    sunIntensity: 1.35,
    ambientIntensity: 0.9,
  },
  monsoon: {
    id: 'monsoon',
    label: 'Heavy Monsoon',
    description:
      'Active monsoon downpour: diffuse solar generation continues at reduced output while wet roads add drag and boarding times lengthen.',
    solarAvailabilityFactor: 0.18,
    sunshineHoursEquivalent: 1.1,
    dwellMultiplier: 1.35,
    rollingResistanceMultiplier: 1.12,
    rainIntensity: 1.0,
    roadRoughness: 0.2,
    skyColor: '#4a5864',
    fogColor: '#566470',
    fogDensity: 0.0075,
    sunIntensity: 0.85,
    ambientIntensity: 0.72,
  },
};

export const VEHICLE_ASSUMPTIONS = {
  modelName: 'CODE GAVA E-Transit 12M',
  massKg: 14500, // Curb + average passenger load (sample value)
  gravity: 9.81,
  wheelRadiusM: 0.51,
  lengthM: 11.8,
  widthM: 2.55,
  heightM: 3.15,
  wheelbaseM: 5.9,
  frontAxleOffsetM: 2.95,
  rearAxleOffsetM: -2.95,
  batteryCapacityKwh: 240,
  initialBatteryPct: 72,
  supercapCapacityKwh: 4.5,
  initialSupercapPct: 68,
  baseAuxPowerKw: 9.5, // HVAC, lighting, controls
  drivetrainEfficiency: 0.88,
  regenEfficiency: 0.62,
  maxRegenPowerKw: 145,
  aerodynamicCdA: 4.4, // m^2
  rollingResistanceCoeff: 0.0085,
  wirelessMaxPowerKw: 180,
  wirelessTransferEfficiency: 0.89,
  solarPerformanceRatio: 0.78,
  simulationDisclaimer: 'SIMULATED ESTIMATES — NOT FIELD MEASUREMENTS',
};

export function mapWeatherModeToCondition(
  mode: 'sunny' | 'cloudy' | 'light_rain' | 'heavy_monsoon'
): WeatherCondition {
  if (mode === 'light_rain' || mode === 'heavy_monsoon') return 'monsoon';
  return mode;
}
