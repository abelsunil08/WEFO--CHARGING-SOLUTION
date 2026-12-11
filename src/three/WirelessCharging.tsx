import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EnergyParticles } from './EnergyParticles';

interface WirelessChargingProps {
  active: boolean;
  position?: [number, number, number];
}

export const WirelessCharging: React.FC<WirelessChargingProps> = ({
  active,
  position = [0, 0.12, 0.4]
}) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    if (ring1Ref.current) {
      ring1Ref.current.position.y = position[1] + 0.14 + ((t * 0.35) % 0.45);
      ring1Ref.current.scale.setScalar(0.95 + Math.sin(t * 3) * 0.06);
    }
    if (ring2Ref.current) {
      ring2Ref.current.position.y = position[1] + 0.14 + (((t + 0.6) * 0.35) % 0.45);
      ring2Ref.current.scale.setScalar(0.85 + Math.cos(t * 3) * 0.06);
    }
  });

  return (
    <group>
      {active && (
        <>
          <mesh
            ref={ring1Ref}
            position={[position[0], position[1] + 0.2, position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.45, 0.56, 28]} />
            <meshBasicMaterial color="#39C95A" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh
            ref={ring2Ref}
            position={[position[0], position[1] + 0.35, position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.32, 0.42, 28]} />
            <meshBasicMaterial color="#39C95A" transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      <EnergyParticles active={active} origin={position} height={0.58} />
    </group>
  );
};
