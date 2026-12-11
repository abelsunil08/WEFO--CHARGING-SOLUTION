import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface BusOccupantsProps {
  steerAngleRef?: React.MutableRefObject<number>;
}

interface SeatedPassengerSpec {
  id: string;
  x: number;
  z: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'short' | 'bun' | 'parted';
  leanYaw?: number;
  holdingPhone?: boolean;
}

interface StandingPassengerSpec {
  id: string;
  x: number;
  z: number;
  yaw: number;
  heightScale: number;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'short' | 'bun' | 'parted';
  raiseArm: 'left' | 'right';
}

const SEATED_PASSENGERS: SeatedPassengerSpec[] = [
  {
    id: 'p-front-curb-1',
    x: -0.97,
    z: 2.25,
    shirtColor: '#cfd8e3',
    pantsColor: '#252c36',
    skinColor: '#8d5d42',
    hairColor: '#161414',
    hairStyle: 'parted',
    leanYaw: 0.06,
  },
  {
    id: 'p-front-curb-2',
    x: -0.59,
    z: 2.25,
    shirtColor: '#8f302c',
    pantsColor: '#1f2329',
    skinColor: '#9c6b4e',
    hairColor: '#181515',
    hairStyle: 'bun',
    leanYaw: -0.05,
  },
  {
    id: 'p-row2-driver',
    x: 0.97,
    z: 1.3,
    shirtColor: '#2f5d50',
    pantsColor: '#20242a',
    skinColor: '#7d4f37',
    hairColor: '#151313',
    hairStyle: 'short',
    holdingPhone: true,
  },
  {
    id: 'p-row2-curb',
    x: -0.97,
    z: 1.3,
    shirtColor: '#d9c6a5',
    pantsColor: '#2e343d',
    skinColor: '#a67456',
    hairColor: '#1b1817',
    hairStyle: 'short',
  },
  {
    id: 'p-mid-driver-1',
    x: 0.97,
    z: -1.05,
    shirtColor: '#365878',
    pantsColor: '#1e2228',
    skinColor: '#88593f',
    hairColor: '#161414',
    hairStyle: 'parted',
  },
  {
    id: 'p-mid-driver-2',
    x: 0.59,
    z: -1.05,
    shirtColor: '#b57b3b',
    pantsColor: '#23272e',
    skinColor: '#96654a',
    hairColor: '#171515',
    hairStyle: 'bun',
    holdingPhone: true,
  },
  {
    id: 'p-mid-curb',
    x: -0.59,
    z: -2.0,
    shirtColor: '#e5e7eb',
    pantsColor: '#28303b',
    skinColor: '#7a4d35',
    hairColor: '#141212',
    hairStyle: 'short',
  },
  {
    id: 'p-rear-driver-1',
    x: 0.97,
    z: -3.95,
    shirtColor: '#4c5b4a',
    pantsColor: '#1d2126',
    skinColor: '#8e5d43',
    hairColor: '#181616',
    hairStyle: 'short',
  },
  {
    id: 'p-rear-driver-2',
    x: 0.97,
    z: -4.85,
    shirtColor: '#6b4156',
    pantsColor: '#21242b',
    skinColor: '#9f6d50',
    hairColor: '#161414',
    hairStyle: 'bun',
  },
  {
    id: 'p-rear-aisle',
    x: 0.59,
    z: -4.85,
    shirtColor: '#566473',
    pantsColor: '#1c2026',
    skinColor: '#83543b',
    hairColor: '#141212',
    hairStyle: 'short',
  },
];

const STANDING_PASSENGERS: StandingPassengerSpec[] = [
  {
    id: 'stand-front',
    x: -0.17,
    z: 1.55,
    yaw: 0.35,
    heightScale: 1.0,
    shirtColor: '#3d5a73',
    pantsColor: '#22262e',
    skinColor: '#8d5c42',
    hairColor: '#151313',
    hairStyle: 'short',
    raiseArm: 'left',
  },
  {
    id: 'stand-mid',
    x: 0.18,
    z: -0.95,
    yaw: -0.25,
    heightScale: 0.96,
    shirtColor: '#b89f82',
    pantsColor: '#20242a',
    skinColor: '#9c6a4e',
    hairColor: '#181616',
    hairStyle: 'bun',
    raiseArm: 'right',
  },
];

const HumanHead: React.FC<{
  skinColor: string;
  hairColor: string;
  hairStyle: 'short' | 'bun' | 'parted';
}> = ({ skinColor, hairColor, hairStyle }) => (
  <group>
    <mesh position={[0, -0.09, 0]}>
      <cylinderGeometry args={[0.042, 0.048, 0.08, 12]} />
      <meshStandardMaterial color={skinColor} roughness={0.68} />
    </mesh>
    <mesh scale={[0.92, 1.08, 0.98]} castShadow>
      <sphereGeometry args={[0.095, 16, 14]} />
      <meshStandardMaterial color={skinColor} roughness={0.66} />
    </mesh>
    {/* Hair Cap */}
    <mesh position={[0, 0.025, -0.015]} scale={[0.96, 1.02, 1.04]}>
      <sphereGeometry args={[0.094, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      <meshStandardMaterial color={hairColor} roughness={0.85} />
    </mesh>
    {hairStyle === 'bun' && (
      <mesh position={[0, 0.01, -0.105]}>
        <sphereGeometry args={[0.048, 12, 10]} />
        <meshStandardMaterial color={hairColor} roughness={0.85} />
      </mesh>
    )}
    {hairStyle === 'parted' && (
      <mesh position={[0, -0.01, -0.065]} scale={[1.0, 1.15, 0.65]}>
        <sphereGeometry args={[0.082, 12, 10]} />
        <meshStandardMaterial color={hairColor} roughness={0.85} />
      </mesh>
    )}
  </group>
);

const SeatedPassenger: React.FC<{ spec: SeatedPassengerSpec }> = ({ spec }) => {
  // Base at floor y = 0.42; seat cushion top sits ~0.37m above floor
  return (
    <group position={[spec.x, 0.42, spec.z - 0.02]} rotation={[0, spec.leanYaw ?? 0, 0]}>
      {/* Pelvis & Thighs */}
      <mesh position={[0, 0.41, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.095, 0.14, 6, 12]} />
        <meshStandardMaterial color={spec.pantsColor} roughness={0.82} />
      </mesh>
      {[-0.08, 0.08].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0]}>
          {/* Thigh */}
          <mesh position={[0, 0.42, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.056, 0.26, 6, 10]} />
            <meshStandardMaterial color={spec.pantsColor} roughness={0.82} />
          </mesh>
          {/* Calf */}
          <mesh position={[0, 0.22, 0.29]} rotation={[0.06, 0, 0]}>
            <capsuleGeometry args={[0.046, 0.28, 6, 10]} />
            <meshStandardMaterial color={spec.pantsColor} roughness={0.82} />
          </mesh>
          {/* Shoe */}
          <mesh position={[0, 0.035, 0.32]}>
            <boxGeometry args={[0.08, 0.055, 0.17]} />
            <meshStandardMaterial color="#18191c" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Torso */}
      <mesh position={[0, 0.69, -0.02]} rotation={[-0.1, 0, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.32, 8, 14]} />
        <meshStandardMaterial color={spec.shirtColor} roughness={0.78} />
      </mesh>

      {/* Arms resting in lap or holding phone */}
      {[-0.155, 0.155].map((ax, idx) => (
        <group key={idx} position={[ax, 0.8, -0.02]}>
          <mesh position={[0, -0.1, 0.05]} rotation={[0.45, 0, idx === 0 ? 0.12 : -0.12]}>
            <capsuleGeometry args={[0.038, 0.17, 6, 10]} />
            <meshStandardMaterial color={spec.shirtColor} roughness={0.78} />
          </mesh>
          <mesh
            position={[idx === 0 ? 0.04 : -0.04, -0.19, 0.18]}
            rotation={[spec.holdingPhone ? 1.15 : 1.4, 0, idx === 0 ? -0.3 : 0.3]}
          >
            <capsuleGeometry args={[0.032, 0.17, 6, 10]} />
            <meshStandardMaterial color={spec.skinColor} roughness={0.68} />
          </mesh>
        </group>
      ))}
      {spec.holdingPhone && (
        <mesh position={[0, 0.64, 0.24]} rotation={[-0.45, 0, 0]}>
          <boxGeometry args={[0.055, 0.1, 0.008]} />
          <meshStandardMaterial color="#17191c" emissive="#8ec5ff" emissiveIntensity={0.4} />
        </mesh>
      )}

      {/* Head */}
      <group position={[0, 1.07, -0.03]}>
        <HumanHead
          skinColor={spec.skinColor}
          hairColor={spec.hairColor}
          hairStyle={spec.hairStyle}
        />
      </group>
    </group>
  );
};

const StandingPassenger: React.FC<{
  spec: StandingPassengerSpec;
  bodyRef: (el: THREE.Group | null) => void;
}> = ({ spec, bodyRef }) => (
  <group
    ref={bodyRef}
    position={[spec.x, 0.42, spec.z]}
    rotation={[0, spec.yaw, 0]}
    scale={[spec.heightScale, spec.heightScale, spec.heightScale]}
  >
    {/* Legs */}
    {[-0.08, 0.08].map((lx, idx) => (
      <group key={idx} position={[lx, 0, 0]}>
        <mesh position={[0, 0.43, 0]}>
          <capsuleGeometry args={[0.054, 0.64, 6, 10]} />
          <meshStandardMaterial color={spec.pantsColor} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.035, 0.03]}>
          <boxGeometry args={[0.08, 0.055, 0.17]} />
          <meshStandardMaterial color="#18191c" roughness={0.7} />
        </mesh>
      </group>
    ))}

    {/* Torso */}
    <mesh position={[0, 1.06, 0]} castShadow>
      <capsuleGeometry args={[0.125, 0.36, 8, 14]} />
      <meshStandardMaterial color={spec.shirtColor} roughness={0.78} />
    </mesh>

    {/* Raised Arm Reaching Overhead Handrail / Stanchion */}
    {([-1, 1] as const).map((sideSign, idx) => {
      const isRaised =
        (sideSign === -1 && spec.raiseArm === 'left') ||
        (sideSign === 1 && spec.raiseArm === 'right');
      return (
        <group key={idx} position={[sideSign * 0.16, 1.24, 0]}>
          {isRaised ? (
            <>
              <mesh position={[sideSign * 0.02, 0.14, 0.04]} rotation={[0.3, 0, -sideSign * 0.25]}>
                <capsuleGeometry args={[0.036, 0.2, 6, 10]} />
                <meshStandardMaterial color={spec.shirtColor} roughness={0.78} />
              </mesh>
              <mesh position={[sideSign * 0.05, 0.34, 0.09]} rotation={[0.15, 0, -sideSign * 0.1]}>
                <capsuleGeometry args={[0.03, 0.2, 6, 10]} />
                <meshStandardMaterial color={spec.skinColor} roughness={0.68} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, -0.14, 0.01]} rotation={[0.08, 0, sideSign * 0.08]}>
                <capsuleGeometry args={[0.036, 0.2, 6, 10]} />
                <meshStandardMaterial color={spec.shirtColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.34, 0.04]} rotation={[0.22, 0, 0]}>
                <capsuleGeometry args={[0.03, 0.19, 6, 10]} />
                <meshStandardMaterial color={spec.skinColor} roughness={0.68} />
              </mesh>
            </>
          )}
        </group>
      );
    })}

    {/* Head */}
    <group position={[0, 1.48, 0.01]}>
      <HumanHead
        skinColor={spec.skinColor}
        hairColor={spec.hairColor}
        hairStyle={spec.hairStyle}
      />
    </group>
  </group>
);

export const BusOccupants: React.FC<BusOccupantsProps> = ({ steerAngleRef }) => {
  const driverHeadRef = useRef<THREE.Group>(null);
  const driverWheelHandsRef = useRef<THREE.Group>(null);
  const conductorRef = useRef<THREE.Group>(null);
  const standingRefs = useRef<(THREE.Group | null)[]>([]);

  const standingSpecs = useMemo(() => STANDING_PASSENGERS, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const steer = steerAngleRef?.current ?? 0;

    if (driverHeadRef.current) {
      driverHeadRef.current.rotation.y = steer * 0.45 + Math.sin(t * 0.7) * 0.04;
    }
    if (driverWheelHandsRef.current) {
      driverWheelHandsRef.current.rotation.z = -steer * 0.6;
    }
    if (conductorRef.current) {
      conductorRef.current.rotation.z = Math.sin(t * 1.4) * 0.015;
    }
    standingRefs.current.forEach((el, idx) => {
      if (el) {
        el.rotation.z = Math.sin(t * 1.6 + idx * 1.7) * 0.014;
      }
    });
  });

  return (
    <group name="bus-occupants">
      {/* === 1. BUS DRIVER (Seated at Cockpit +X=0.66, Z=4.65 facing +Z windshield) === */}
      <group position={[0.66, 0.42, 4.67]}>
        {/* Pelvis & Legs reaching pedals */}
        <mesh position={[0, 0.41, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.095, 0.14, 6, 12]} />
          <meshStandardMaterial color="#1f252e" roughness={0.82} />
        </mesh>
        {[-0.09, 0.09].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.42, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.056, 0.27, 6, 10]} />
              <meshStandardMaterial color="#1f252e" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.22, 0.34]} rotation={[-0.2, 0, 0]}>
              <capsuleGeometry args={[0.046, 0.28, 6, 10]} />
              <meshStandardMaterial color="#1f252e" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.035, 0.41]}>
              <boxGeometry args={[0.085, 0.055, 0.18]} />
              <meshStandardMaterial color="#151719" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Crisp Khaki Driver Transit Uniform Shirt */}
        <mesh position={[0, 0.7, -0.02]} rotation={[-0.08, 0, 0]} castShadow>
          <capsuleGeometry args={[0.125, 0.34, 8, 14]} />
          <meshStandardMaterial color="#9e8760" roughness={0.76} />
        </mesh>
        {/* Shoulder Epaulettes */}
        {[-0.12, 0.12].map((ex, idx) => (
          <mesh key={idx} position={[ex, 0.87, -0.02]}>
            <boxGeometry args={[0.07, 0.015, 0.045]} />
            <meshStandardMaterial color="#232a34" roughness={0.6} />
          </mesh>
        ))}

        {/* Driver Arms & Hands Holding Steering Wheel */}
        <group ref={driverWheelHandsRef} position={[0, 0.82, 0.02]}>
          {[-0.16, 0.16].map((ax, idx) => (
            <group key={idx} position={[ax, 0, 0]}>
              <mesh position={[0, -0.06, 0.1]} rotation={[0.92, 0, idx === 0 ? -0.15 : 0.15]}>
                <capsuleGeometry args={[0.038, 0.18, 6, 10]} />
                <meshStandardMaterial color="#9e8760" roughness={0.76} />
              </mesh>
              <mesh position={[idx === 0 ? 0.02 : -0.02, 0.03, 0.26]} rotation={[1.45, 0, 0]}>
                <capsuleGeometry args={[0.032, 0.19, 6, 10]} />
                <meshStandardMaterial color="#87583e" roughness={0.68} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Driver Head */}
        <group ref={driverHeadRef} position={[0, 1.09, -0.02]}>
          <HumanHead skinColor="#87583e" hairColor="#161414" hairStyle="short" />
        </group>
      </group>

      {/* === 2. BUS CONDUCTOR (Standing in Aisle near Rear/Mid Door with Satchel & Ticket Machine) === */}
      <group ref={conductorRef} position={[0.15, 0.42, -3.28]} rotation={[0, -0.45, 0]}>
        {/* Trousers & Shoes */}
        {[-0.08, 0.08].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.43, 0]}>
              <capsuleGeometry args={[0.055, 0.64, 6, 10]} />
              <meshStandardMaterial color="#292d34" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.035, 0.03]}>
              <boxGeometry args={[0.085, 0.055, 0.18]} />
              <meshStandardMaterial color="#16181b" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Khaki Conductor Uniform Shirt */}
        <mesh position={[0, 1.06, 0]} castShadow>
          <capsuleGeometry args={[0.128, 0.36, 8, 14]} />
          <meshStandardMaterial color="#a89068" roughness={0.76} />
        </mesh>

        {/* Cross-Chest Leather Ticket Satchel Strap & Cash Pouch */}
        <mesh position={[0, 1.04, 0]} rotation={[0, 0, 0.62]}>
          <boxGeometry args={[0.035, 0.48, 0.27]} />
          <meshStandardMaterial color="#38251a" roughness={0.7} />
        </mesh>
        <mesh position={[-0.14, 0.82, 0.04]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.08, 0.18, 0.16]} />
          <meshStandardMaterial color="#2e1e14" roughness={0.72} />
        </mesh>

        {/* Left Arm Holding Electronic Ticketing Machine (ETM) */}
        <group position={[-0.16, 1.24, 0]}>
          <mesh position={[0, -0.12, 0.04]} rotation={[0.35, 0, -0.1]}>
            <capsuleGeometry args={[0.036, 0.2, 6, 10]} />
            <meshStandardMaterial color="#a89068" roughness={0.76} />
          </mesh>
          <mesh position={[0.04, -0.22, 0.17]} rotation={[1.15, 0, 0.2]}>
            <capsuleGeometry args={[0.03, 0.18, 6, 10]} />
            <meshStandardMaterial color="#80523a" roughness={0.68} />
          </mesh>
          {/* Handheld Ticketing Device */}
          <mesh position={[0.06, -0.2, 0.27]} rotation={[-0.5, 0, 0]}>
            <boxGeometry args={[0.068, 0.14, 0.032]} />
            <meshStandardMaterial color="#1a1d21" emissive="#39C95A" emissiveIntensity={0.28} />
          </mesh>
        </group>

        {/* Right Arm Raised Holding Vertical Stainless Stanchion */}
        <group position={[0.16, 1.24, 0]}>
          <mesh position={[0.04, 0.04, 0.06]} rotation={[0.75, 0, -0.4]}>
            <capsuleGeometry args={[0.036, 0.2, 6, 10]} />
            <meshStandardMaterial color="#a89068" roughness={0.76} />
          </mesh>
          <mesh position={[0.12, 0.14, 0.14]} rotation={[0.5, 0, -0.2]}>
            <capsuleGeometry args={[0.03, 0.19, 6, 10]} />
            <meshStandardMaterial color="#80523a" roughness={0.68} />
          </mesh>
        </group>

        {/* Conductor Head */}
        <group position={[0, 1.48, 0.01]}>
          <HumanHead skinColor="#80523a" hairColor="#161414" hairStyle="short" />
        </group>
      </group>

      {/* === 3. SEATED PASSENGERS === */}
      {SEATED_PASSENGERS.map((p) => (
        <SeatedPassenger key={p.id} spec={p} />
      ))}

      {/* === 4. STANDING PASSENGERS === */}
      {standingSpecs.map((p, idx) => (
        <StandingPassenger
          key={p.id}
          spec={p}
          bodyRef={(el) => {
            standingRefs.current[idx] = el;
          }}
        />
      ))}
    </group>
  );
};
