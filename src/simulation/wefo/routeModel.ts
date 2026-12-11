import * as THREE from 'three';
import { ROUTE_CONTROL_POINTS, SIMULATED_CORRIDOR_KM } from './routeConfig';

export interface RouteSample {
  t: number;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  quaternion: THREE.Quaternion;
  gradeRatio: number;
  gradePercent: number;
  curvature: number;
}

const curvePoints = ROUTE_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
export const ROUTE_CURVE = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.5);
export const ROUTE_CURVE_LENGTH_M = ROUTE_CURVE.getLength();
export const METERS_SCALE_TO_SIM_KM = SIMULATED_CORRIDOR_KM / (ROUTE_CURVE_LENGTH_M / 1000);

const _upWorld = new THREE.Vector3(0, 1, 0);
const _tPrev = new THREE.Vector3();
const _tNext = new THREE.Vector3();
const _rotMatrix = new THREE.Matrix4();

export function sampleRouteAt(tRaw: number): RouteSample {
  const t = THREE.MathUtils.clamp(tRaw, 0, 1);
  const position = ROUTE_CURVE.getPointAt(t);
  const tangent = ROUTE_CURVE.getTangentAt(t).normalize();

  const right = new THREE.Vector3().crossVectors(tangent, _upWorld);
  if (right.lengthSq() < 1e-6) {
    right.set(1, 0, 0);
  } else {
    right.normalize();
  }

  const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
  const left = right.clone().negate();
  _rotMatrix.makeBasis(left, up, tangent);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(_rotMatrix);

  const horizontalLen = Math.hypot(tangent.x, tangent.z) || 1e-4;
  const gradeRatio = tangent.y / horizontalLen;
  const gradePercent = gradeRatio * 100;

  const dt = 0.008;
  const t0 = Math.max(0, t - dt);
  const t1 = Math.min(1, t + dt);
  _tPrev.copy(ROUTE_CURVE.getTangentAt(t0));
  _tNext.copy(ROUTE_CURVE.getTangentAt(t1));
  const headingPrev = Math.atan2(_tPrev.x, _tPrev.z);
  const headingNext = Math.atan2(_tNext.x, _tNext.z);
  let dHeading = headingNext - headingPrev;
  while (dHeading > Math.PI) dHeading -= Math.PI * 2;
  while (dHeading < -Math.PI) dHeading += Math.PI * 2;

  const ds = Math.max(0.5, (t1 - t0) * ROUTE_CURVE_LENGTH_M);
  const curvature = dHeading / ds;

  return {
    t,
    position,
    tangent,
    right,
    up,
    quaternion,
    gradeRatio,
    gradePercent,
    curvature,
  };
}

// Sculpted Western Ghats / Kerala hill terrain with realistic sloped roadside embankments (Reference Video 2)
export function getTerrainHeightAt(x: number, z: number, samples?: THREE.Vector3[]): number {
  const pts = samples || getCachedRouteSamples();
  let minDistSq = Infinity;
  let nearestY = 0;

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      nearestY = p.y;
    }
  }

  const dist = Math.sqrt(minDistSq);
  // Keep road corridor completely clear (dist <= 5.6m)
  const roadBlend = THREE.MathUtils.smoothstep(dist, 5.6, 20.0);

  // Steep hill cuts & flanking embankments inspired by Reference Video 2 (00:29 - 00:39)
  const cutBank = Math.max(0, Math.sin(x * 0.022 + z * 0.015)) * 18.0;
  const ridgeWave =
    Math.sin(x * 0.018) * Math.cos(z * 0.016) * 14.0 +
    Math.sin(x * 0.045 + 1.1) * Math.sin(z * 0.038) * 6.0;

  const distFromCenter = Math.hypot(x, z);
  const perimeterRidge = THREE.MathUtils.smoothstep(distFromCenter, 170, 320) * 34;

  const naturalElevation = nearestY + ridgeWave + cutBank * 0.65 + perimeterRidge - 1.2;
  const roadBedY = nearestY - 0.18;

  return THREE.MathUtils.lerp(roadBedY, naturalElevation, roadBlend);
}

let cachedSamples: THREE.Vector3[] | null = null;
export function getCachedRouteSamples(count = 240): THREE.Vector3[] {
  if (cachedSamples && cachedSamples.length === count + 1) {
    return cachedSamples;
  }
  cachedSamples = ROUTE_CURVE.getSpacedPoints(count);
  return cachedSamples;
}
