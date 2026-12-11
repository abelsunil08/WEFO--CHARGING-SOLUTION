import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface EnergyFlowProps {
  active: boolean;
}

export const EnergyFlow: React.FC<EnergyFlowProps> = ({ active }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { geo, seeds } = useMemo(() => {
    const count = 48;
    const positions = new Float32Array(count * 3);
    const seedOffsets = new Float32Array(count * 2);

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const rad = 0.12 + (i % 5) * 0.08;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = (i / count) * 0.25;
      positions[i * 3 + 2] = Math.sin(ang) * rad + 0.25;
      seedOffsets[i * 2] = ang;
      seedOffsets[i * 2 + 1] = rad;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo: g, seeds: seedOffsets };
  }, []);

  useFrame(({ clock }) => {
    if (!active || !pointsRef.current) return;
    const t = clock.getElapsedTime();
    const attr = geo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const count = arr.length / 3;

    for (let i = 0; i < count; i++) {
      const phase = ((t * 1.6 + i / count) % 1);
      const ang = seeds[i * 2] + t * 1.2;
      const rad = seeds[i * 2 + 1] * (1.1 - phase * 0.35);
      arr[i * 3] = Math.cos(ang) * rad;
      arr[i * 3 + 1] = 0.04 + phase * 0.24; // Rises from ground coil to underbody bus receiver
      arr[i * 3 + 2] = Math.sin(ang) * rad + 0.25;
    }
    attr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <group name="wireless-energy-flow">
      <points ref={pointsRef} geometry={geo}>
        <pointsMaterial
          color="#39C95A"
          size={0.075}
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      {/* Subtle Aurora Green floor ring glow under receiver */}
      <mesh position={[0, 0.025, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.56, 32]} />
        <meshBasicMaterial color="#39C95A" transparent opacity={0.48} depthWrite={false} />
      </mesh>
    </group>
  );
};
