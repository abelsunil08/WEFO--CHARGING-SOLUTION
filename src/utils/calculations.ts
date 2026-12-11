import { BusStopData } from '../data/sampleStops';
import { clamp } from '../simulation/validation';

export interface RoutePositionSnapshot {
  distanceKm: number;
  currentStop: BusStopData;
  nextStop: BusStopData;
  segmentIndex: number;
  segmentProgress: number;
  elevationM: number;
  gradientPct: number;
}

export function interpolateRoutePosition(
  stops: BusStopData[],
  distanceKm: number
): RoutePositionSnapshot {
  if (stops.length === 0) {
    throw new Error('Route stops cannot be empty.');
  }
  const maxKm = stops[stops.length - 1].kmMarker;
  const clampedKm = clamp(distanceKm, 0, maxKm);

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (clampedKm >= a.kmMarker && clampedKm <= b.kmMarker) {
      const span = Math.max(0.001, b.kmMarker - a.kmMarker);
      const t = clamp((clampedKm - a.kmMarker) / span, 0, 1);
      return {
        distanceKm: clampedKm,
        currentStop: a,
        nextStop: b,
        segmentIndex: i,
        segmentProgress: t,
        elevationM: a.elevationM + (b.elevationM - a.elevationM) * t,
        gradientPct: a.gradientToNextPct
      };
    }
  }

  const last = stops[stops.length - 1];
  return {
    distanceKm: maxKm,
    currentStop: last,
    nextStop: last,
    segmentIndex: stops.length - 1,
    segmentProgress: 1,
    elevationM: last.elevationM,
    gradientPct: 0
  };
}
