export interface RouteStopConfig {
  id: string;
  name: string;
  role: string;
  t: number; // Normalized position along spline [0..1]
  hasWirelessCharger: boolean;
  hasSolarRoof: boolean;
  solarArrayKw: number;
  stationaryStorageKwh: number;
  maxChargerPowerKw: number;
  baseDwellSeconds: number;
  typicalCrowd: 'Low' | 'Medium' | 'High';
  upcomingGradePct: number;
  sideOffsetSign: 1 | -1; // Curb side placement
}

// 3D control points defining a continuous Kerala hill-road corridor (in meters, scaled for smooth 3D visibility)
// Total physical route representation: 6.40 km sample hill corridor
export const ROUTE_CONTROL_POINTS: [number, number, number][] = [
  [-210, 0.0, 140],
  [-155, 0.2, 118],
  [-95, 1.4, 88],
  [-35, 3.8, 52],
  [25, 8.2, 18],
  [85, 14.5, -14],
  [145, 20.8, -58],
  [185, 23.0, -112],
  [150, 19.2, -165],
  [90, 12.6, -185],
  [25, 6.4, -158],
  [-45, 2.2, -122],
  [-115, 0.6, -90],
  [-180, 0.2, -55],
];

export const SIMULATED_CORRIDOR_KM = 6.4;

export const ROUTE_STOPS: RouteStopConfig[] = [
  {
    id: 'stop-1',
    name: 'Valley Depot (Departure)',
    role: 'Solar Charging Terminal',
    t: 0.05,
    hasWirelessCharger: true,
    hasSolarRoof: true,
    solarArrayKw: 32,
    stationaryStorageKwh: 120,
    maxChargerPowerKw: 180,
    baseDwellSeconds: 5.5,
    typicalCrowd: 'Medium',
    upcomingGradePct: 4.5,
    sideOffsetSign: 1,
  },
  {
    id: 'stop-2',
    name: 'Foothill Market',
    role: 'Standard Passenger Shelter',
    t: 0.24,
    hasWirelessCharger: false,
    hasSolarRoof: true,
    solarArrayKw: 12,
    stationaryStorageKwh: 0,
    maxChargerPowerKw: 0,
    baseDwellSeconds: 4.5,
    typicalCrowd: 'High',
    upcomingGradePct: 8.2,
    sideOffsetSign: 1,
  },
  {
    id: 'stop-3',
    name: 'Ridge Junction',
    role: 'High-Priority Smart Charging Stop',
    t: 0.47,
    hasWirelessCharger: true,
    hasSolarRoof: true,
    solarArrayKw: 40,
    stationaryStorageKwh: 160,
    maxChargerPowerKw: 180,
    baseDwellSeconds: 6.5,
    typicalCrowd: 'High',
    upcomingGradePct: 9.8,
    sideOffsetSign: 1,
  },
  {
    id: 'stop-4',
    name: 'Mist Pass Shelter',
    role: 'Downhill Regen Approach Stop',
    t: 0.72,
    hasWirelessCharger: false,
    hasSolarRoof: false,
    solarArrayKw: 0,
    stationaryStorageKwh: 0,
    maxChargerPowerKw: 0,
    baseDwellSeconds: 4.0,
    typicalCrowd: 'Low',
    upcomingGradePct: -7.4,
    sideOffsetSign: 1,
  },
  {
    id: 'stop-5',
    name: 'Highland Valley Hub',
    role: 'Destination Wireless Hub',
    t: 0.94,
    hasWirelessCharger: true,
    hasSolarRoof: true,
    solarArrayKw: 36,
    stationaryStorageKwh: 140,
    maxChargerPowerKw: 180,
    baseDwellSeconds: 7.0,
    typicalCrowd: 'Medium',
    upcomingGradePct: 0.5,
    sideOffsetSign: 1,
  },
];
