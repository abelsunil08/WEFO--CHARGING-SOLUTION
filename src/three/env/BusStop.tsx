import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RouteStopConfig } from '../../simulation/wefo/routeConfig';
import { sampleRouteAt } from '../../simulation/wefo/routeModel';
import { DwellProgressState, StopPassengers } from './StopPassengers';

interface BusStopProps {
  stop: RouteStopConfig;
  isChargingHere: boolean;
  isBusStoppedHere: boolean;
  dwellProgressRef?: React.MutableRefObject<DwellProgressState>;
  resetToken?: number;
}

function createSolarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e1b2e';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#335380';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const BusStop: React.FC<BusStopProps> = ({
  stop,
  isChargingHere,
  isBusStoppedHere,
  dwellProgressRef,
  resetToken = 0,
}) => {
  const solarTex = useMemo(() => createSolarTexture(), []);

  const { position, quaternion } = useMemo(() => {
    const s = sampleRouteAt(stop.t);
    return {
      position: s.position,
      quaternion: s.quaternion,
    };
  }, [stop.t]);

  // Bus drives in door-curb lane (-1.5m along local +X). Stop platform sits at -4.7m along local +X
  return (
    <group position={position} quaternion={quaternion} name={`bus-stop-${stop.id}`}>
      {/* Ground Wireless Transmitter Coil Pad (ONLY on wireless charging stops, centered in bus lane x=-1.5) */}
      {stop.hasWirelessCharger && (
        <group position={[-1.5, 0.032, 0]}>
          {/* Pad Housing Slab */}
          <mesh receiveShadow>
            <boxGeometry args={[1.65, 0.028, 2.25]} />
            <meshStandardMaterial color="#1f2326" roughness={0.65} metalness={0.3} />
          </mesh>
          {/* Primary Induction Coil Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
            <ringGeometry args={[0.42, 0.56, 32]} />
            <meshStandardMaterial
              color={isChargingHere ? '#39C95A' : '#3d5443'}
              emissive="#39C95A"
              emissiveIntensity={isChargingHere ? 1.8 : 0.2}
            />
          </mesh>
          {/* Inner Center Core */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
            <circleGeometry args={[0.24, 24]} />
            <meshStandardMaterial
              color="#15261b"
              emissive="#39C95A"
              emissiveIntensity={isChargingHere ? 1.1 : 0.1}
            />
          </mesh>
        </group>
      )}

      {/* Raised Passenger Platform & Shelter (Curb side x = -5.15, spans z = -5.4..+5.4 covering all 3 doors) */}
      <group position={[-5.15, 0.08, 0]} rotation={[0, Math.PI, 0]}>
        {/* Concrete Boarding Platform */}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <boxGeometry args={[2.5, 0.16, 10.8]} />
          <meshStandardMaterial color="#6e7378" roughness={0.86} />
        </mesh>

        {/* Tactile Safety Curb Strip */}
        <mesh position={[-1.15, 0.135, 0]}>
          <boxGeometry args={[0.16, 0.02, 10.6]} />
          <meshStandardMaterial color={stop.hasWirelessCharger ? '#39C95A' : '#d6a428'} roughness={0.6} />
        </mesh>

        {/* Shelter Steel Frame Columns */}
        {[-2.4, 2.4].map((z, idx) => (
          <mesh key={idx} position={[0.7, 1.5, z]} castShadow>
            <boxGeometry args={[0.14, 2.8, 0.14]} />
            <meshStandardMaterial color="#1d2023" roughness={0.45} metalness={0.75} />
          </mesh>
        ))}

        {/* Rear Tempered Glass Windbreak */}
        <mesh position={[0.72, 1.4, 0]}>
          <boxGeometry args={[0.04, 2.2, 4.7]} />
          <meshPhysicalMaterial
            color="#202a30"
            transparent
            opacity={0.42}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>

        {/* Cantilevered Roof Canopy (with Solar PV Array if solar-enabled) */}
        <mesh position={[0.05, 2.95, 0]} rotation={[0, 0, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[2.45, 0.12, 6.4]} />
          <meshStandardMaterial color="#25282c" roughness={0.5} metalness={0.6} />
        </mesh>
        {stop.hasSolarRoof && (
          <mesh position={[0.05, 3.03, 0]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[2.25, 0.04, 6.0]} />
            <meshStandardMaterial map={solarTex} roughness={0.22} metalness={0.55} />
          </mesh>
        )}

        {/* Overhead Shelter LED Strip */}
        <mesh position={[-0.2, 2.86, 0]}>
          <boxGeometry args={[0.12, 0.04, 4.4]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fff6e0"
            emissiveIntensity={isBusStoppedHere ? 1.6 : 0.75}
          />
        </mesh>

        {/* Passenger Bench */}
        <mesh position={[0.28, 0.56, 0]} castShadow>
          <boxGeometry args={[0.52, 0.08, 3.2]} />
          <meshStandardMaterial color="#3c4146" roughness={0.6} metalness={0.4} />
        </mesh>

        {/* Bus Stop Sign Totem (set cleanly at rear-outer corner of platform) */}
        <group position={[0.62, 0.12, 4.95]}>
          <mesh position={[0, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 2.9, 10]} />
            <meshStandardMaterial color="#222" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <boxGeometry args={[0.12, 0.62, 0.45]} />
            <meshStandardMaterial color="#171717" roughness={0.4} />
          </mesh>
          {/* Charging Status Beacon on Totem */}
          <mesh position={[0, 2.95, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.45]} />
            <meshStandardMaterial
              color={stop.hasWirelessCharger ? '#39C95A' : '#A0A0A0'}
              emissive={stop.hasWirelessCharger ? '#39C95A' : '#171717'}
              emissiveIntensity={isChargingHere ? 2.2 : stop.hasWirelessCharger ? 0.45 : 0}
            />
          </mesh>
        </group>

        {/* Power Electronics Enclosure & Stationary Battery Storage (Wireless Stops Only) */}
        {stop.hasWirelessCharger && (
          <group position={[0.58, 0.12, -3.7]}>
            {/* Power Electronics Cabinet */}
            <mesh position={[0, 0.85, 0]} castShadow>
              <boxGeometry args={[0.8, 1.5, 0.9]} />
              <meshStandardMaterial color="#e5e7ea" roughness={0.4} metalness={0.2} />
            </mesh>
            {/* Stationary Battery Storage Cabinet */}
            <mesh position={[0, 0.85, -1.05]} castShadow>
              <boxGeometry args={[0.8, 1.5, 0.95]} />
              <meshStandardMaterial color="#24292e" roughness={0.45} metalness={0.4} />
            </mesh>
            {/* Status LED Strip */}
            <mesh position={[-0.41, 1.25, 0]}>
              <boxGeometry args={[0.02, 0.35, 0.12]} />
              <meshStandardMaterial
                color="#39C95A"
                emissive="#39C95A"
                emissiveIntensity={isChargingHere ? 2.0 : 0.35}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Animated Waiting, Entering, and Exiting Commuters */}
      <StopPassengers
        stop={stop}
        isBusStoppedHere={isBusStoppedHere}
        dwellProgressRef={dwellProgressRef}
        resetToken={resetToken}
      />
    </group>
  );
};
