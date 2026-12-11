import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface BusLightingProps {
  headlightsOn?: boolean;
  isBraking?: boolean;
  indicatorState?: 'none' | 'curb' | 'hazard';
  isCharging?: boolean;
}

export const BusLighting: React.FC<BusLightingProps> = ({
  headlightsOn = true,
  isBraking = false,
  indicatorState = 'none',
  isCharging = false,
}) => {
  const curbIndRef = useRef<THREE.MeshStandardMaterial>(null);
  const driverIndRef = useRef<THREE.MeshStandardMaterial>(null);
  const chargeStatusMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const bezelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111315',
        roughness: 0.28,
        metalness: 0.45,
      }),
    []
  );

  const chromeRingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#dce2e8',
        roughness: 0.14,
        metalness: 0.95,
        envMapIntensity: 1.5,
      }),
    []
  );

  const lensCoverMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const blink = Math.sin(t * 7.5) > 0 ? 2.1 : 0.08;

    if (curbIndRef.current) {
      curbIndRef.current.emissiveIntensity =
        indicatorState === 'curb' || indicatorState === 'hazard' ? blink : 0.14;
    }
    if (driverIndRef.current) {
      driverIndRef.current.emissiveIntensity =
        indicatorState === 'hazard' ? blink : 0.14;
    }
    if (chargeStatusMatRef.current) {
      chargeStatusMatRef.current.emissiveIntensity = isCharging
        ? 1.4 + Math.sin(t * 4) * 0.35
        : 0.1;
    }
  });

  const headlightIntensity = headlightsOn ? 2.2 : 0.35;
  const brakeIntensity = isBraking ? 2.6 : 0.78;

  return (
    <group name="bus-lighting">
      {/* Front Multi-Optic Projector Headlights with Chrome Reflector Shrouds & Clear Lens Covers */}
      {([-1, 1] as const).map((sideSign, idx) => {
        const xBase = sideSign * 0.98;
        const yaw = -sideSign * 0.06;
        return (
          <group key={idx} position={[xBase, 0.54, 5.875]} rotation={[0, yaw, 0]}>
            {/* Dark Sculpted Housing Pocket */}
            <mesh position={[0, 0.01, -0.004]} material={bezelMat}>
              <boxGeometry args={[0.38, 0.15, 0.025]} />
            </mesh>

            {/* Outer Low-Beam Projector + Chrome Shroud Ring + Convex Glass Dome */}
            <group position={[sideSign * 0.1, 0.01, 0.012]}>
              <mesh material={chromeRingMat}>
                <torusGeometry args={[0.049, 0.008, 10, 24]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.041, 0.041, 0.016, 20]} />
                <meshStandardMaterial
                  color="#eef5ff"
                  emissive="#f4f8ff"
                  emissiveIntensity={headlightIntensity}
                  roughness={0.08}
                />
              </mesh>
              <mesh scale={[1, 1, 0.55]} material={lensCoverMat}>
                <sphereGeometry args={[0.046, 16, 12]} />
              </mesh>
            </group>

            {/* Inner High-Beam Projector + Chrome Shroud Ring */}
            <group position={[-sideSign * 0.04, 0.0, 0.016]}>
              <mesh material={chromeRingMat}>
                <torusGeometry args={[0.039, 0.007, 10, 22]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.016, 20]} />
                <meshStandardMaterial
                  color="#eef5ff"
                  emissive="#e8f2ff"
                  emissiveIntensity={headlightIntensity * 0.9}
                  roughness={0.08}
                />
              </mesh>
            </group>

            {/* LED Daytime Running Light (DRL) Signature Eyebrow */}
            <mesh position={[sideSign * 0.02, 0.072, 0.014]} rotation={[0, 0, sideSign * 0.06]}>
              <boxGeometry args={[0.31, 0.014, 0.014]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#f0f7ff"
                emissiveIntensity={1.55}
              />
            </mesh>
          </group>
        );
      })}

      {/* Front Outer Corner Amber Turn Indicators */}
      <mesh position={[-1.18, 0.56, 5.855]} rotation={[Math.PI / 2, 0, 0.12]}>
        <cylinderGeometry args={[0.028, 0.028, 0.024, 14]} />
        <meshStandardMaterial
          ref={curbIndRef}
          color="#ff9d00"
          emissive="#ff9500"
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh position={[1.18, 0.56, 5.855]} rotation={[Math.PI / 2, 0, -0.12]}>
        <cylinderGeometry args={[0.028, 0.028, 0.024, 14]} />
        <meshStandardMaterial
          ref={driverIndRef}
          color="#ff9d00"
          emissive="#ff9500"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Rear Lower White Bumper 4-Pod Circular LED Taillight Clusters with Chrome Trim Rings */}
      {([-1, 1] as const).map((sideSign, sIdx) => (
        <group key={sIdx} position={[sideSign * 0.9, 0.53, -5.91]}>
          <mesh position={[0, 0.01, 0.008]} material={bezelMat}>
            <boxGeometry args={[0.48, 0.125, 0.016]} />
          </mesh>
          {[
            { x: sideSign * 0.19, r: 0.038, col: '#cc4a14', em: '#ff6a1a', int: brakeIntensity * 0.8 },
            { x: sideSign * 0.065, r: 0.044, col: '#8f1312', em: '#e81f1f', int: brakeIntensity },
            { x: -sideSign * 0.065, r: 0.04, col: '#8f1312', em: '#e02420', int: brakeIntensity * 0.8 },
            { x: -sideSign * 0.185, r: 0.035, col: '#d8e0e8', em: '#ffffff', int: 0.65 },
          ].map((pod, pIdx) => (
            <group key={pIdx} position={[pod.x, 0.01, -0.005]}>
              <mesh material={chromeRingMat}>
                <torusGeometry args={[pod.r, 0.006, 8, 20]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[pod.r - 0.004, pod.r - 0.004, 0.02, 18]} />
                <meshStandardMaterial
                  color={pod.col}
                  emissive={pod.em}
                  emissiveIntensity={pod.int}
                  roughness={0.14}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Upper Rear Corner Red LED Brake/Marker Strips */}
      {([-1.06, 1.06] as const).map((x, idx) => (
        <mesh key={idx} position={[x, 2.58, -5.9]}>
          <boxGeometry args={[0.2, 0.042, 0.025]} />
          <meshStandardMaterial
            color="#961615"
            emissive="#ff2a2a"
            emissiveIntensity={isBraking ? 2.3 : 1.05}
          />
        </mesh>
      ))}

      {/* Side Amber Clearance Marker Lights on Lower White Skirt Sill */}
      {[-3.6, -1.2, 1.6, 3.8].map((z, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[-1.275, 0.375, z]}>
            <boxGeometry args={[0.015, 0.038, 0.1]} />
            <meshStandardMaterial color="#ff9d00" emissive="#ff9500" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[1.275, 0.375, z]}>
            <boxGeometry args={[0.015, 0.038, 0.1]} />
            <meshStandardMaterial color="#ff9d00" emissive="#ff9500" emissiveIntensity={0.85} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Curb-Side Aurora Green Wireless Charging Status Bar */}
      <mesh position={[-1.264, 0.9, -1.32]}>
        <boxGeometry args={[0.014, 0.036, 1.15]} />
        <meshStandardMaterial
          ref={chargeStatusMatRef}
          color="#39C95A"
          emissive="#39C95A"
          emissiveIntensity={0.12}
        />
      </mesh>
    </group>
  );
};
