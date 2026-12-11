import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { VEHICLE_ASSUMPTIONS } from '../../simulation/wefo/assumptions';
import { createTyreBumpTexture } from './busTextures';

interface BusWheelsProps {
  wheelRotationRef: React.MutableRefObject<number>;
  steerAngleRef: React.MutableRefObject<number>;
}

const WHEEL_R = VEHICLE_ASSUMPTIONS.wheelRadiusM; // 0.51m
const FRONT_Z = 3.1;
const REAR_Z = -2.85;
const FRONT_X = 1.09;
const REAR_X = 1.06;

function createTyreLatheGeometry(width: number): THREE.LatheGeometry {
  const hw = width / 2;
  const rOuter = WHEEL_R;
  const rRim = 0.295;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rRim, -hw * 0.88),
    new THREE.Vector2(rRim + 0.035, -hw * 0.96),
    new THREE.Vector2(rOuter - 0.09, -hw * 1.03),
    new THREE.Vector2(rOuter - 0.025, -hw * 0.92),
    new THREE.Vector2(rOuter, -hw * 0.76),
    new THREE.Vector2(rOuter, hw * 0.76),
    new THREE.Vector2(rOuter - 0.025, hw * 0.92),
    new THREE.Vector2(rOuter - 0.09, hw * 1.03),
    new THREE.Vector2(rRim + 0.035, hw * 0.96),
    new THREE.Vector2(rRim, hw * 0.88),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted concave deep-dish commercial alloy rim profile
function createRimDishGeometry(width: number, sign: number): THREE.LatheGeometry {
  const hw = width / 2;
  const outer = sign * hw * 0.88;
  const inner = -sign * hw * 0.75;
  const dishDepth = sign * hw * 0.34;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.08, dishDepth + sign * 0.03),
    new THREE.Vector2(0.145, dishDepth),
    new THREE.Vector2(0.245, outer * 0.72),
    new THREE.Vector2(0.285, outer * 0.98),
    new THREE.Vector2(0.302, outer),
    new THREE.Vector2(0.302, inner),
    new THREE.Vector2(0.275, inner),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

interface SingleWheelProps {
  side: 'left' | 'right';
  isRear?: boolean;
  wheelRef: React.RefObject<THREE.Group>;
  tyreGeo: THREE.BufferGeometry;
  rimDishGeo: THREE.BufferGeometry;
  tyreMat: THREE.Material;
  rimMat: THREE.Material;
  hubMat: THREE.Material;
  brakeMat: THREE.Material;
}

const SingleWheel: React.FC<SingleWheelProps> = ({
  side,
  isRear,
  wheelRef,
  tyreGeo,
  rimDishGeo,
  tyreMat,
  rimMat,
  hubMat,
  brakeMat,
}) => {
  const sign = side === 'left' ? 1 : -1;
  const cutoutAngles = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  const dishFaceX = sign * (isRear ? 0.118 : 0.082);
  const hubFaceX = sign * (isRear ? 0.135 : 0.095);

  return (
    <group ref={wheelRef}>
      {/* Sculpted Radial Rubber Tyre */}
      <mesh geometry={tyreGeo} material={tyreMat} castShadow receiveShadow />

      {/* Sculpted Concave Brushed Alloy Rim Dish */}
      <mesh geometry={rimDishGeo} material={rimMat} castShadow />

      {/* Machined Outer Rim Lip Ring */}
      <mesh
        position={[sign * (isRear ? 0.155 : 0.112), 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={rimMat}
      >
        <torusGeometry args={[0.296, 0.015, 12, 36]} />
      </mesh>

      {/* Deep-Dish Dark Center Hub Cap + Beveled Ring */}
      <mesh
        position={[hubFaceX, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={hubMat}
      >
        <cylinderGeometry args={[0.102, 0.122, 0.056, 24]} />
      </mesh>
      <mesh
        position={[hubFaceX + sign * 0.025, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={rimMat}
      >
        <torusGeometry args={[0.096, 0.008, 8, 24]} />
      </mesh>

      {/* 10 Precision Ventilation Pockets + Bezel Rings + Hex Lug Nuts */}
      {cutoutAngles.map((ang, idx) => (
        <group key={idx}>
          <mesh
            position={[
              dishFaceX,
              Math.cos(ang) * 0.214,
              Math.sin(ang) * 0.214,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={hubMat}
          >
            <cylinderGeometry args={[0.027, 0.029, 0.022, 14]} />
          </mesh>
          <mesh
            position={[
              hubFaceX - sign * 0.004,
              Math.cos(ang + 0.31) * 0.138,
              Math.sin(ang + 0.31) * 0.138,
            ]}
            rotation={[0, 0, Math.PI / 2]}
            material={rimMat}
          >
            <cylinderGeometry args={[0.012, 0.013, 0.032, 6]} />
          </mesh>
        </group>
      ))}

      {/* Internal Regenerative Disc Brake Rotor */}
      <mesh
        position={[-sign * 0.055, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={brakeMat}
      >
        <cylinderGeometry args={[0.225, 0.225, 0.034, 24]} />
      </mesh>
    </group>
  );
};

export const BusWheels: React.FC<BusWheelsProps> = ({ wheelRotationRef, steerAngleRef }) => {
  const flSteerRef = useRef<THREE.Group>(null);
  const frSteerRef = useRef<THREE.Group>(null);
  const flSpinRef = useRef<THREE.Group>(null);
  const frSpinRef = useRef<THREE.Group>(null);
  const rlSpinRef = useRef<THREE.Group>(null);
  const rrSpinRef = useRef<THREE.Group>(null);

  const frontTyreGeo = useMemo(() => createTyreLatheGeometry(0.28), []);
  const rearTyreGeo = useMemo(() => createTyreLatheGeometry(0.38), []);
  const frontRimLeftGeo = useMemo(() => createRimDishGeometry(0.28, 1), []);
  const frontRimRightGeo = useMemo(() => createRimDishGeometry(0.28, -1), []);
  const rearRimLeftGeo = useMemo(() => createRimDishGeometry(0.38, 1), []);
  const rearRimRightGeo = useMemo(() => createRimDishGeometry(0.38, -1), []);
  const tyreBumpTex = useMemo(() => createTyreBumpTexture(), []);

  const tyreMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17191b',
        roughness: 0.86,
        metalness: 0.05,
        bumpMap: tyreBumpTex,
        bumpScale: 0.018,
      }),
    [tyreBumpTex]
  );

  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#dce1e7',
        roughness: 0.16,
        metalness: 0.92,
        envMapIntensity: 1.5,
      }),
    []
  );

  const hubMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1c1e21',
        roughness: 0.44,
        metalness: 0.65,
      }),
    []
  );

  const brakeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#52575e',
        roughness: 0.38,
        metalness: 0.82,
      }),
    []
  );

  useFrame(() => {
    const spin = wheelRotationRef.current;
    const steer = steerAngleRef.current;

    if (flSteerRef.current) flSteerRef.current.rotation.y = steer;
    if (frSteerRef.current) frSteerRef.current.rotation.y = steer;

    if (flSpinRef.current) flSpinRef.current.rotation.x = spin;
    if (frSpinRef.current) frSpinRef.current.rotation.x = spin;
    if (rlSpinRef.current) rlSpinRef.current.rotation.x = spin;
    if (rrSpinRef.current) rrSpinRef.current.rotation.x = spin;
  });

  return (
    <group name="bus-wheels">
      <group ref={flSteerRef} position={[FRONT_X, WHEEL_R, FRONT_Z]}>
        <SingleWheel
          side="left"
          wheelRef={flSpinRef}
          tyreGeo={frontTyreGeo}
          rimDishGeo={frontRimLeftGeo}
          tyreMat={tyreMat}
          rimMat={rimMat}
          hubMat={hubMat}
          brakeMat={brakeMat}
        />
      </group>
      <group ref={frSteerRef} position={[-FRONT_X, WHEEL_R, FRONT_Z]}>
        <SingleWheel
          side="right"
          wheelRef={frSpinRef}
          tyreGeo={frontTyreGeo}
          rimDishGeo={frontRimRightGeo}
          tyreMat={tyreMat}
          rimMat={rimMat}
          hubMat={hubMat}
          brakeMat={brakeMat}
        />
      </group>
      <group position={[REAR_X, WHEEL_R, REAR_Z]}>
        <SingleWheel
          side="left"
          isRear
          wheelRef={rlSpinRef}
          tyreGeo={rearTyreGeo}
          rimDishGeo={rearRimLeftGeo}
          tyreMat={tyreMat}
          rimMat={rimMat}
          hubMat={hubMat}
          brakeMat={brakeMat}
        />
      </group>
      <group position={[-REAR_X, WHEEL_R, REAR_Z]}>
        <SingleWheel
          side="right"
          isRear
          wheelRef={rrSpinRef}
          tyreGeo={rearTyreGeo}
          rimDishGeo={rearRimRightGeo}
          tyreMat={tyreMat}
          rimMat={rimMat}
          hubMat={hubMat}
          brakeMat={brakeMat}
        />
      </group>
    </group>
  );
};

export const BUS_WHEEL_RADIUS_M = WHEEL_R;
