import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RouteStopConfig } from '../../simulation/wefo/routeConfig';

export interface DwellProgressState {
  stopId: string | null;
  progress: number;
}

interface StopPassengersProps {
  stop: RouteStopConfig;
  isBusStoppedHere: boolean;
  dwellProgressRef?: React.MutableRefObject<DwellProgressState>;
  resetToken?: number;
}

interface Waypoint {
  x: number;
  z: number;
}

interface CommuterConfig {
  id: string;
  role: 'enter' | 'exit';
  waypoints: Waypoint[];
  startP: number;
  endP: number;
  idleYaw: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'short' | 'bun' | 'parted';
  carryingBag?: boolean;
}

function getGroundHeightAtX(x: number): number {
  // Platform curb at x = -3.90 (y = 0.21), Bus door floor at x = -2.75 (y = 0.42)
  if (x <= -3.85) return 0.21;
  if (x >= -2.75) return 0.42;
  const alpha = (x - -3.85) / (-2.75 - -3.85);
  return 0.21 + alpha * (0.42 - 0.21);
}

function buildCommutersForStop(crowd: 'Low' | 'Medium' | 'High'): CommuterConfig[] {
  const entering: CommuterConfig[] = [
    {
      id: 'in-1',
      role: 'enter',
      waypoints: [
        { x: -4.25, z: 4.68 },
        { x: -3.7, z: 4.72 },
        { x: -2.75, z: 4.72 },
        { x: -1.7, z: 4.55 },
      ],
      startP: 0.14,
      endP: 0.68,
      idleYaw: Math.PI / 2,
      shirtColor: '#2f5f8f',
      pantsColor: '#1f2329',
      skinColor: '#8d5d42',
      hairColor: '#151313',
      hairStyle: 'short',
      carryingBag: true,
    },
    {
      id: 'in-2',
      role: 'enter',
      waypoints: [
        { x: -4.55, z: 4.18 },
        { x: -3.75, z: 4.65 },
        { x: -2.75, z: 4.72 },
        { x: -1.65, z: 4.15 },
      ],
      startP: 0.28,
      endP: 0.84,
      idleYaw: Math.PI / 2 - 0.15,
      shirtColor: '#9c3c36',
      pantsColor: '#252930',
      skinColor: '#9f6d50',
      hairColor: '#181616',
      hairStyle: 'bun',
    },
  ];

  if (crowd === 'Medium' || crowd === 'High') {
    entering.push({
      id: 'in-3',
      role: 'enter',
      waypoints: [
        { x: -4.3, z: -4.65 },
        { x: -3.7, z: -4.68 },
        { x: -2.75, z: -4.68 },
        { x: -1.68, z: -4.45 },
      ],
      startP: 0.44,
      endP: 0.91,
      idleYaw: Math.PI / 2,
      shirtColor: '#d9c9ab',
      pantsColor: '#282d35',
      skinColor: '#7f5138',
      hairColor: '#141212',
      hairStyle: 'short',
    });
  }

  if (crowd === 'High') {
    entering.push({
      id: 'in-4',
      role: 'enter',
      waypoints: [
        { x: -4.72, z: 3.62 },
        { x: -3.9, z: 4.55 },
        { x: -2.75, z: 4.72 },
        { x: -1.62, z: 3.85 },
      ],
      startP: 0.48,
      endP: 0.93,
      idleYaw: Math.PI / 2 - 0.2,
      shirtColor: '#3a6655',
      pantsColor: '#20242a',
      skinColor: '#936247',
      hairColor: '#161414',
      hairStyle: 'parted',
      carryingBag: true,
    });
  }

  const exiting: CommuterConfig[] = [
    {
      id: 'out-1',
      role: 'exit',
      waypoints: [
        { x: -1.65, z: 0.28 },
        { x: -2.75, z: 0.28 },
        { x: -3.95, z: 0.35 },
        { x: -4.85, z: -1.4 },
      ],
      startP: 0.08,
      endP: 0.64,
      idleYaw: -Math.PI / 2,
      shirtColor: '#c48d44',
      pantsColor: '#22262e',
      skinColor: '#88583e',
      hairColor: '#161414',
      hairStyle: 'parted',
    },
  ];

  if (crowd === 'Medium' || crowd === 'High') {
    exiting.push({
      id: 'out-2',
      role: 'exit',
      waypoints: [
        { x: -1.62, z: -4.68 },
        { x: -2.75, z: -4.68 },
        { x: -4.0, z: -4.5 },
        { x: -4.95, z: -3.15 },
      ],
      startP: 0.09,
      endP: 0.44,
      idleYaw: -Math.PI / 2,
      shirtColor: '#566473',
      pantsColor: '#1d2128',
      skinColor: '#9c6b4e',
      hairColor: '#171515',
      hairStyle: 'short',
      carryingBag: true,
    });
  }

  if (crowd === 'High') {
    exiting.push({
      id: 'out-3',
      role: 'exit',
      waypoints: [
        { x: -1.55, z: 0.34 },
        { x: -2.75, z: 0.28 },
        { x: -4.05, z: 0.65 },
        { x: -4.8, z: 1.9 },
      ],
      startP: 0.24,
      endP: 0.82,
      idleYaw: -Math.PI / 2,
      shirtColor: '#754860',
      pantsColor: '#23262e',
      skinColor: '#7d4f37',
      hairColor: '#151313',
      hairStyle: 'bun',
    });
  }

  return [...entering, ...exiting];
}

function samplePath(waypoints: Waypoint[], u: number): { x: number; z: number; yaw: number } {
  const clamped = THREE.MathUtils.clamp(u, 0, 1);
  const segCount = waypoints.length - 1;
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const p0 = waypoints[idx];
  const p1 = waypoints[idx + 1];
  const x = THREE.MathUtils.lerp(p0.x, p1.x, localT);
  const z = THREE.MathUtils.lerp(p0.z, p1.z, localT);
  const dx = p1.x - p0.x;
  const dz = p1.z - p0.z;
  const yaw = Math.atan2(dx, dz);
  return { x, z, yaw };
}

interface CommuterRefs {
  root: THREE.Group | null;
  legL: THREE.Group | null;
  legR: THREE.Group | null;
  armL: THREE.Group | null;
  armR: THREE.Group | null;
}

const CommuterFigure: React.FC<{
  cfg: CommuterConfig;
  setRefs: (refs: CommuterRefs) => void;
}> = ({ cfg, setRefs }) => {
  const refs = useRef<CommuterRefs>({
    root: null,
    legL: null,
    legR: null,
    armL: null,
    armR: null,
  });

  const bind = (key: keyof CommuterRefs) => (el: THREE.Group | null) => {
    refs.current[key] = el;
    setRefs(refs.current);
  };

  return (
    <group
      ref={bind('root')}
      position={[cfg.waypoints[0].x, getGroundHeightAtX(cfg.waypoints[0].x), cfg.waypoints[0].z]}
      rotation={[0, cfg.idleYaw, 0]}
      visible={cfg.role === 'enter'}
    >
      {/* Left & Right Articulated Legs */}
      <group ref={bind('legL')} position={[-0.08, 0.78, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.052, 0.62, 6, 10]} />
          <meshStandardMaterial color={cfg.pantsColor} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.74, 0.03]}>
          <boxGeometry args={[0.08, 0.055, 0.17]} />
          <meshStandardMaterial color="#18191c" roughness={0.7} />
        </mesh>
      </group>

      <group ref={bind('legR')} position={[0.08, 0.78, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.052, 0.62, 6, 10]} />
          <meshStandardMaterial color={cfg.pantsColor} roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.74, 0.03]}>
          <boxGeometry args={[0.08, 0.055, 0.17]} />
          <meshStandardMaterial color="#18191c" roughness={0.7} />
        </mesh>
      </group>

      {/* Torso */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <capsuleGeometry args={[0.122, 0.36, 8, 12]} />
        <meshStandardMaterial color={cfg.shirtColor} roughness={0.78} />
      </mesh>

      {/* Optional Commuter Backpack */}
      {cfg.carryingBag && (
        <mesh position={[0, 1.08, -0.15]} castShadow>
          <boxGeometry args={[0.21, 0.3, 0.12]} />
          <meshStandardMaterial color="#232830" roughness={0.82} />
        </mesh>
      )}

      {/* Left & Right Articulated Arms */}
      <group ref={bind('armL')} position={[-0.16, 1.24, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.035, 0.2, 6, 10]} />
          <meshStandardMaterial color={cfg.shirtColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.34, 0.02]}>
          <capsuleGeometry args={[0.029, 0.18, 6, 10]} />
          <meshStandardMaterial color={cfg.skinColor} roughness={0.68} />
        </mesh>
      </group>

      <group ref={bind('armR')} position={[0.16, 1.24, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.035, 0.2, 6, 10]} />
          <meshStandardMaterial color={cfg.shirtColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.34, 0.02]}>
          <capsuleGeometry args={[0.029, 0.18, 6, 10]} />
          <meshStandardMaterial color={cfg.skinColor} roughness={0.68} />
        </mesh>
      </group>

      {/* Neck & Head */}
      <group position={[0, 1.47, 0.01]}>
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[0.04, 0.046, 0.08, 10]} />
          <meshStandardMaterial color={cfg.skinColor} roughness={0.68} />
        </mesh>
        <mesh scale={[0.92, 1.08, 0.98]} castShadow>
          <sphereGeometry args={[0.092, 14, 12]} />
          <meshStandardMaterial color={cfg.skinColor} roughness={0.66} />
        </mesh>
        <mesh position={[0, 0.025, -0.015]} scale={[0.96, 1.02, 1.04]}>
          <sphereGeometry args={[0.091, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={cfg.hairColor} roughness={0.85} />
        </mesh>
        {cfg.hairStyle === 'bun' && (
          <mesh position={[0, 0.01, -0.1]}>
            <sphereGeometry args={[0.046, 10, 8]} />
            <meshStandardMaterial color={cfg.hairColor} roughness={0.85} />
          </mesh>
        )}
        {cfg.hairStyle === 'parted' && (
          <mesh position={[0, -0.01, -0.06]} scale={[1.0, 1.15, 0.65]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={cfg.hairColor} roughness={0.85} />
          </mesh>
        )}
      </group>
    </group>
  );
};

export const StopPassengers: React.FC<StopPassengersProps> = ({
  stop,
  isBusStoppedHere,
  dwellProgressRef,
  resetToken = 0,
}) => {
  const commuters = useMemo(() => buildCommutersForStop(stop.typicalCrowd), [stop.typicalCrowd]);
  const commuterRefs = useRef<Record<string, CommuterRefs>>({});
  const completedStopRef = useRef(false);

  useEffect(() => {
    completedStopRef.current = false;
  }, [resetToken]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const isActiveHere =
      isBusStoppedHere && dwellProgressRef?.current.stopId === stop.id;
    const p = isActiveHere ? dwellProgressRef!.current.progress : 0;

    if (isActiveHere && p > 0.92) {
      completedStopRef.current = true;
    }

    commuters.forEach((cfg, idx) => {
      const r = commuterRefs.current[cfg.id];
      if (!r?.root) return;

      let u = 0;
      let visible = false;
      let isWalking = false;

      if (cfg.role === 'enter') {
        if (!isActiveHere) {
          // Wait on platform before bus arrives; stay boarded once bus departs
          visible = !completedStopRef.current;
          u = 0;
        } else if (p < cfg.startP) {
          visible = true;
          u = 0;
        } else if (p <= cfg.endP) {
          visible = true;
          isWalking = true;
          u = (p - cfg.startP) / (cfg.endP - cfg.startP);
        } else {
          // Boarded cleanly inside the bus doorway
          visible = false;
          u = 1;
        }
      } else {
        // Exiting passengers emerge from inside the open doors and stay on the shelter platform
        if (!isActiveHere) {
          visible = completedStopRef.current;
          u = completedStopRef.current ? 1 : 0;
        } else if (p < cfg.startP) {
          visible = false;
          u = 0;
        } else if (p <= cfg.endP) {
          visible = true;
          isWalking = true;
          u = (p - cfg.startP) / (cfg.endP - cfg.startP);
        } else {
          visible = true;
          u = 1;
        }
      }

      r.root.visible = visible;
      if (!visible) return;

      const sample = samplePath(cfg.waypoints, u);
      const groundY = getGroundHeightAtX(sample.x);

      if (isWalking) {
        const walkPhase = t * 9.5 + idx * 1.4;
        const swing = Math.sin(walkPhase) * 0.58;
        const bob = Math.abs(Math.sin(walkPhase)) * 0.032;

        r.root.position.set(sample.x, groundY + bob, sample.z);
        r.root.rotation.y = sample.yaw;

        if (r.legL) r.legL.rotation.x = swing;
        if (r.legR) r.legR.rotation.x = -swing;
        if (r.armL) r.armL.rotation.x = -swing * 0.72;
        if (r.armR) r.armR.rotation.x = swing * 0.72;
      } else {
        const idleSway = Math.sin(t * 1.5 + idx * 2.1) * 0.04;
        r.root.position.set(sample.x, groundY, sample.z);
        r.root.rotation.y = cfg.idleYaw + idleSway;

        if (r.legL) r.legL.rotation.x = 0;
        if (r.legR) r.legR.rotation.x = 0;
        if (r.armL) r.armL.rotation.x = 0;
        if (r.armR) r.armR.rotation.x = 0;
      }
    });
  });

  return (
    <group name={`stop-passengers-${stop.id}`}>
      {commuters.map((cfg) => (
        <CommuterFigure
          key={cfg.id}
          cfg={cfg}
          setRefs={(refs) => {
            commuterRefs.current[cfg.id] = refs;
          }}
        />
      ))}
    </group>
  );
};
