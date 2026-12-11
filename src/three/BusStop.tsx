import React, { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { createSolarPanelTexture, createLedSignTexture } from './busTextures';

interface BusStopProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  isChargerEnabled?: boolean;
  isChargingActive?: boolean;
  isAligned?: boolean;
  stopLabel?: string;
  coilZ?: number;
}

/**
 * Full Engineering-Grade Solar + Second-Life WPT Bus Stop Installation:
 * Origin [0, y, 0] sits centered under the bus stopping bay:
 * - Ground transmitter coil pad at [0, 0.03, 1.85] aligned with CodeGavaBus RX coil [0, 0.23, 1.85]
 * - Raised brushed concrete boarding platform starting at curb x = +1.42m (17cm clean gap to doors)
 * - Structural steel & glass shelter, bench seating, monocrystalline solar PV roof canopy
 * - Dedicated MPPT Power Electronics cabinet + Second-Life EV Battery Storage cabinet + safety bollards
 */
export const BusStop: React.FC<BusStopProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isChargerEnabled = true,
  isChargingActive = false,
  isAligned = true,
  stopLabel = 'SOLAR WPT STOP',
  coilZ = 0.25
}) => {
  const concreteMaps = useTexture([
    '/textures/concrete/diff.jpg',
    '/textures/concrete/nor.jpg',
    '/textures/concrete/rough.jpg'
  ]);

  useMemo(() => {
    concreteMaps.forEach((t, i) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 5);
      if (i === 0) t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [concreteMaps]);

  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const totemTex = useMemo(() => createLedSignTexture(stopLabel), [stopLabel]);

  return (
    <group position={position} rotation={rotation}>
      {/* Raised Brushed Concrete Boarding Platform (Right roadside shoulder at x = +1.42) */}
      <mesh position={[3.15, 0.14, 0]} receiveShadow>
        <boxGeometry args={[3.46, 0.28, 12.2]} />
        <meshStandardMaterial
          map={concreteMaps[0]}
          normalMap={concreteMaps[1]}
          roughnessMap={concreteMaps[2]}
          color="#c4c7c4"
          roughness={0.84}
        />
      </mesh>

      {/* Tactile Yellow Safety Boarding Curb Edge */}
      <mesh position={[1.48, 0.285, 0]}>
        <boxGeometry args={[0.14, 0.02, 11.8]} />
        <meshStandardMaterial color="#dbb636" roughness={0.62} />
      </mesh>

      {/* Structural Steel Columns & Architectural Glass Windbreak */}
      {[-4.2, 0, 4.2].map((z, idx) => (
        <mesh key={idx} position={[4.15, 1.95, z]} castShadow>
          <boxGeometry args={[0.14, 3.6, 0.14]} />
          <meshStandardMaterial color="#2b2f31" metalness={0.68} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[4.3, 1.82, 0]}>
        <boxGeometry args={[0.04, 2.75, 8.6]} />
        <meshPhysicalMaterial
          color="#dae4e6"
          roughness={0.05}
          clearcoat={1}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Passenger Stainless Seating Bench (with central backrest frame) */}
      <group position={[3.65, 0.56, -1.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.08, 3.6]} />
          <meshStandardMaterial color="#aeb5b7" metalness={0.55} roughness={0.36} />
        </mesh>
        <mesh position={[0.24, 0.26, 0]}>
          <boxGeometry args={[0.06, 0.42, 3.6]} />
          <meshStandardMaterial color="#34393b" metalness={0.55} roughness={0.4} />
        </mesh>
      </group>

      {/* Route & WPT Telemetry Transit Totem at Forward Shelter Edge */}
      <group position={[2.25, 1.5, 5.15]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 2.7, 0.85]} />
          <meshStandardMaterial color="#212425" metalness={0.45} roughness={0.38} />
        </mesh>
        <mesh position={[-0.12, 0.78, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.72, 0.2]} />
          <meshBasicMaterial map={totemTex} />
        </mesh>
        {/* Route Beacon Ring */}
        <mesh position={[-0.12, 0.18, 0]}>
          <boxGeometry args={[0.02, 0.65, 0.08]} />
          <meshBasicMaterial color={isChargerEnabled ? '#39C95A' : '#6c7270'} />
        </mesh>
      </group>

      {/* Angled Solar Roof Canopy + PV Modules + Conduit */}
      <group position={[3.25, 3.74, 0]} rotation={[0, 0, 0.14]}>
        <mesh castShadow>
          <boxGeometry args={[3.95, 0.12, 10.6]} />
          <meshStandardMaterial color="#2b2f31" metalness={0.62} roughness={0.3} />
        </mesh>
        {/* Warm LED Shelter Downlight Strip */}
        <mesh position={[-0.45, -0.075, 0]}>
          <boxGeometry args={[0.26, 0.025, 9.2]} />
          <meshBasicMaterial color="#fff3d6" />
        </mesh>
        {[-3.35, 0, 3.35].map((zOff, i) => (
          <mesh key={i} position={[0, 0.085, zOff]}>
            <boxGeometry args={[3.55, 0.04, 3.12]} />
            <meshPhysicalMaterial
              map={solarTex}
              metalness={0.7}
              roughness={0.18}
              clearcoat={0.85}
            />
          </mesh>
        ))}
      </group>

      {/* Power Electronics (MPPT + High-Freq WPT Inverter) & Second-Life EV Battery Enclosure */}
      <group position={[3.6, 0.28, -7.2]}>
        {/* Concrete Equipment Plinth */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[2.1, 0.16, 3.1]} />
          <meshStandardMaterial color="#8f9490" roughness={0.88} />
        </mesh>

        {/* Cabinet 1: MPPT Conditioning & Resonant WPT Inverter */}
        <group position={[-0.1, 1.02, 0.72]}>
          <mesh castShadow>
            <boxGeometry args={[1.15, 1.75, 1.1]} />
            <meshStandardMaterial color="#d2d7d4" metalness={0.48} roughness={0.34} />
          </mesh>
          <mesh position={[-0.585, 0.08, 0]}>
            <boxGeometry args={[0.02, 1.28, 0.84]} />
            <meshStandardMaterial color="#3c4244" metalness={0.45} roughness={0.48} />
          </mesh>
          {[-0.25, 0, 0.25].map((lz, li) => (
            <mesh key={`inv-louver-${li}`} position={[-0.6, -0.25, lz]}>
              <boxGeometry args={[0.02, 0.42, 0.12]} />
              <meshStandardMaterial color="#232728" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[-0.605, 0.56, 0]}>
            <boxGeometry args={[0.02, 0.08, 0.56]} />
            <meshBasicMaterial color={isChargingActive ? '#39C95A' : isChargerEnabled ? '#2c7d41' : '#555555'} />
          </mesh>
        </group>

        {/* Cabinet 2: Assessed Second-Life Stationary EV Battery Storage Rack */}
        <group position={[-0.1, 1.1, -0.7]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 1.9, 1.35]} />
            <meshStandardMaterial color="#c4c9c6" metalness={0.46} roughness={0.38} />
          </mesh>
          <mesh position={[-0.635, 0, 0]}>
            <boxGeometry args={[0.02, 1.44, 1.02]} />
            <meshStandardMaterial color="#363b3d" metalness={0.42} roughness={0.5} />
          </mesh>
          <mesh position={[-0.65, 0.36, 0]}>
            <boxGeometry args={[0.02, 0.64, 0.07]} />
            <meshBasicMaterial color={isChargerEnabled ? '#39C95A' : '#A31C1B'} />
          </mesh>
        </group>

        {/* Protective Yellow/Charcoal Concrete Safety Bollards */}
        {[-1.4, 1.4].map((bz, bi) => (
          <mesh key={`bollard-${bi}`} position={[-1.08, 0.48, bz]} castShadow>
            <cylinderGeometry args={[0.075, 0.085, 0.85, 12]} />
            <meshStandardMaterial color="#dbb636" metalness={0.35} roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Ground-Level Wireless Transmission Pad centered under bus RX coil */}
      <group position={[0, 0.032, coilZ]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.15, 0.04, 2.35]} />
          <meshStandardMaterial color="#3b4042" roughness={0.48} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.85, 2.05]} />
          <meshPhysicalMaterial color="#1c2420" transparent opacity={0.55} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.78, 32]} />
          <meshStandardMaterial
            color={isChargingActive ? '#39C95A' : isChargerEnabled ? '#b57b45' : '#555555'}
            emissive={isChargingActive ? '#39C95A' : '#000000'}
            emissiveIntensity={isChargingActive ? 0.95 : 0}
          />
        </mesh>
        {[-1.02, 1.02].map((x, idx) => (
          <mesh key={idx} position={[x, 0.034, 0]}>
            <boxGeometry args={[0.08, 0.02, 1.95]} />
            <meshBasicMaterial color={isAligned && isChargerEnabled ? '#39C95A' : '#A31C1B'} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
