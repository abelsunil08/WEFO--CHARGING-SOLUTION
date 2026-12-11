import * as THREE from 'three';
import { SAMPLE_STOPS, BusStopData } from '../data/sampleStops';

/**
 * Continuous 3D Kerala hill corridor path connecting all stops along smooth curves
 * and elevation changes derived directly from SAMPLE_STOPS configuration.
 */
export const CORRIDOR_UNITS_PER_KM = 32; // 28 km route = 896 world meters long for 1:1 visual scale
export const CURB_LANE_OFFSET_M = 1.45; // Right-hand curb lane offset adjacent to BusStop platforms

export interface RouteSample {
  km: number;
  centerPos: THREE.Vector3;
  lanePos: THREE.Vector3;
  yawRad: number;
  slopePitchRad: number;
  curvatureRadPerM: number;
  elevationM: number;
  gradientPct: number;
}

export function getTotalRouteKm(): number {
  return SAMPLE_STOPS[SAMPLE_STOPS.length - 1].kmMarker;
}

export function roadCenterXAtZ(z: number): number {
  return Math.sin(z * 0.03) * 8.5 + Math.cos(z * 0.014) * 3.8;
}

/**
 * Smooth C1 elevation interpolation across SAMPLE_STOPS using cosine blending
 * so hill crests and valleys transition cleanly without sudden chassis snaps.
 */
export function roadElevationMetersAtKm(km: number): number {
  const maxKm = getTotalRouteKm();
  const clamped = Math.max(0, Math.min(maxKm, km));
  for (let i = 0; i < SAMPLE_STOPS.length - 1; i++) {
    const a = SAMPLE_STOPS[i];
    const b = SAMPLE_STOPS[i + 1];
    if (clamped >= a.kmMarker && clamped <= b.kmMarker) {
      const span = Math.max(0.001, b.kmMarker - a.kmMarker);
      const t = (clamped - a.kmMarker) / span;
      // Gentle ease near endpoints for smooth crest/valley transition while honoring grade
      const smoothT = 0.5 - 0.5 * Math.cos(Math.PI * t);
      const blendedT = t * 0.72 + smoothT * 0.28;
      return a.elevationM + (b.elevationM - a.elevationM) * blendedT;
    }
  }
  return SAMPLE_STOPS[SAMPLE_STOPS.length - 1].elevationM;
}

/** World Y coordinate at route distance km (matching visual terrain scale + 0.03m asphalt top). */
export function roadWorldYAtKm(km: number): number {
  return (roadElevationMetersAtKm(km) - 45) * 0.036 + 0.03;
}

/**
 * Samples full position, lane alignment, yaw, pitch, curvature & true physical grade at `km`.
 */
export function sampleRouteAtKm(km: number): RouteSample {
  const maxKm = getTotalRouteKm();
  const cKm = Math.max(0, Math.min(maxKm, km));
  const dsKm = 0.04;
  const km0 = Math.max(0, cKm - dsKm);
  const km1 = Math.min(maxKm, cKm + dsKm);
  const spanWorldM = Math.max(0.1, (km1 - km0) * CORRIDOR_UNITS_PER_KM);
  const spanRealM = Math.max(1, (km1 - km0) * 1000);

  const z = cKm * CORRIDOR_UNITS_PER_KM;
  const x = roadCenterXAtZ(z);
  const y = roadWorldYAtKm(cKm);

  const z0 = km0 * CORRIDOR_UNITS_PER_KM;
  const x0 = roadCenterXAtZ(z0);
  const y0 = roadWorldYAtKm(km0);

  const z1 = km1 * CORRIDOR_UNITS_PER_KM;
  const x1 = roadCenterXAtZ(z1);
  const y1 = roadWorldYAtKm(km1);

  const yawRad = Math.atan2(x1 - x0, z1 - z0);
  const dsHorizWorld = Math.max(0.1, Math.hypot(x1 - x0, z1 - z0));
  const slopePitchRad = Math.atan2(y1 - y0, dsHorizWorld);

  // Compute curvature from yaw delta for front-axle wheel steering & gentle body roll
  const zBack = Math.max(0, z - 2.2);
  const zAhead = Math.min(maxKm * CORRIDOR_UNITS_PER_KM, z + 2.2);
  const yawBack = Math.atan2(roadCenterXAtZ(z) - roadCenterXAtZ(zBack), Math.max(0.1, z - zBack));
  const yawAhead = Math.atan2(roadCenterXAtZ(zAhead) - roadCenterXAtZ(z), Math.max(0.1, zAhead - z));
  let dYaw = yawAhead - yawBack;
  while (dYaw > Math.PI) dYaw -= Math.PI * 2;
  while (dYaw < -Math.PI) dYaw += Math.PI * 2;
  const curvatureRadPerM = dYaw / Math.max(1.0, spanWorldM * 0.45);

  const elev0 = roadElevationMetersAtKm(km0);
  const elev1 = roadElevationMetersAtKm(km1);
  const elevC = roadElevationMetersAtKm(cKm);
  const gradientPct = ((elev1 - elev0) / spanRealM) * 100;

  // Perpendicular curb-side vector to the right of forward heading (+Z -> +X)
  // Cross product: Up (0,1,0) x Forward (sin(yaw), 0, cos(yaw)) = (cos(yaw), 0, -sin(yaw)) ... wait:
  // Standing looking along +Z (sin=0, cos=1): (+cos(yaw), 0, -sin(yaw)) points toward +X (doors side).
  const rightX = Math.cos(yawRad);
  const rightZ = -Math.sin(yawRad);

  const centerPos = new THREE.Vector3(x, y, z);
  const lanePos = new THREE.Vector3(
    x + rightX * CURB_LANE_OFFSET_M,
    y,
    z + rightZ * CURB_LANE_OFFSET_M
  );

  return {
    km: cKm,
    centerPos,
    lanePos,
    yawRad,
    slopePitchRad,
    curvatureRadPerM,
    elevationM: elevC,
    gradientPct
  };
}

export interface StopWorldPlacement {
  stop: BusStopData;
  position: [number, number, number];
  rotation: [number, number, number];
}

export function getAllStopPlacements(): StopWorldPlacement[] {
  return SAMPLE_STOPS.map((stop) => {
    const sample = sampleRouteAtKm(stop.kmMarker);
    return {
      stop,
      position: [sample.lanePos.x, sample.lanePos.y - 0.03, sample.lanePos.z],
      rotation: [0, sample.yawRad, 0]
    };
  });
}
