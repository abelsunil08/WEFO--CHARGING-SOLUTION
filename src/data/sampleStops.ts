export interface BusStopData {
  id: string;
  stopNumber: number;
  name: string;
  kmMarker: number;
  elevationM: number;
  gradientToNextPct: number;
  distanceToNextKm: number;
  waitingTimeSec: number;
  passengerCount: number;
  boardingDurationSec: number;
  solarAvailabilityFactor: number;
  downhillRegenAfterNext: number;
  stationaryBatteryKwh: number;
  isChargerEnabled: boolean;
}

export const SAMPLE_STOPS: BusStopData[] = [
  {
    id: 'stop-01',
    stopNumber: 1,
    name: 'Stop 01 — Valley Terminal [DEMO]',
    kmMarker: 0.0,
    elevationM: 45,
    gradientToNextPct: 3.2,
    distanceToNextKm: 3.6,
    waitingTimeSec: 95,
    passengerCount: 28,
    boardingDurationSec: 55,
    solarAvailabilityFactor: 0.88,
    downhillRegenAfterNext: 0.1,
    stationaryBatteryKwh: 96,
    isChargerEnabled: true
  },
  {
    id: 'stop-02',
    stopNumber: 2,
    name: 'Stop 02 — Foothill Market [DEMO]',
    kmMarker: 3.6,
    elevationM: 160,
    gradientToNextPct: 5.8,
    distanceToNextKm: 4.1,
    waitingTimeSec: 45,
    passengerCount: 16,
    boardingDurationSec: 32,
    solarAvailabilityFactor: 0.72,
    downhillRegenAfterNext: 0.08,
    stationaryBatteryKwh: 64,
    isChargerEnabled: false
  },
  {
    id: 'stop-03',
    stopNumber: 3,
    name: 'Stop 03 — Lower Hairpin [DEMO]',
    kmMarker: 7.7,
    elevationM: 398,
    gradientToNextPct: 7.4,
    distanceToNextKm: 3.8,
    waitingTimeSec: 110,
    passengerCount: 34,
    boardingDurationSec: 65,
    solarAvailabilityFactor: 0.81,
    downhillRegenAfterNext: 0.15,
    stationaryBatteryKwh: 88,
    isChargerEnabled: true
  },
  {
    id: 'stop-04',
    stopNumber: 4,
    name: 'Stop 04 — Ridge Junction [DEMO]',
    kmMarker: 11.5,
    elevationM: 679,
    gradientToNextPct: 6.9,
    distanceToNextKm: 3.9,
    waitingTimeSec: 125,
    passengerCount: 41,
    boardingDurationSec: 75,
    solarAvailabilityFactor: 0.85,
    downhillRegenAfterNext: 0.25,
    stationaryBatteryKwh: 92,
    isChargerEnabled: true
  },
  {
    id: 'stop-05',
    stopNumber: 5,
    name: 'Stop 05 — Highland Crest [DEMO]',
    kmMarker: 15.4,
    elevationM: 948,
    gradientToNextPct: -4.8,
    distanceToNextKm: 4.2,
    waitingTimeSec: 40,
    passengerCount: 14,
    boardingDurationSec: 28,
    solarAvailabilityFactor: 0.65,
    downhillRegenAfterNext: 0.92,
    stationaryBatteryKwh: 58,
    isChargerEnabled: false
  },
  {
    id: 'stop-06',
    stopNumber: 6,
    name: 'Stop 06 — Estate Descent [DEMO]',
    kmMarker: 19.6,
    elevationM: 746,
    gradientToNextPct: -7.1,
    distanceToNextKm: 3.5,
    waitingTimeSec: 35,
    passengerCount: 11,
    boardingDurationSec: 24,
    solarAvailabilityFactor: 0.58,
    downhillRegenAfterNext: 0.95,
    stationaryBatteryKwh: 52,
    isChargerEnabled: false
  },
  {
    id: 'stop-07',
    stopNumber: 7,
    name: 'Stop 07 — River Crossing [DEMO]',
    kmMarker: 23.1,
    elevationM: 497,
    gradientToNextPct: 2.1,
    distanceToNextKm: 4.9,
    waitingTimeSec: 80,
    passengerCount: 24,
    boardingDurationSec: 48,
    solarAvailabilityFactor: 0.79,
    downhillRegenAfterNext: 0.45,
    stationaryBatteryKwh: 78,
    isChargerEnabled: true
  },
  {
    id: 'stop-08',
    stopNumber: 8,
    name: 'Stop 08 — Corridor Hub [DEMO]',
    kmMarker: 28.0,
    elevationM: 600,
    gradientToNextPct: 0.0,
    distanceToNextKm: 0.0,
    waitingTimeSec: 120,
    passengerCount: 30,
    boardingDurationSec: 70,
    solarAvailabilityFactor: 0.9,
    downhillRegenAfterNext: 0.2,
    stationaryBatteryKwh: 105,
    isChargerEnabled: true
  }
];
