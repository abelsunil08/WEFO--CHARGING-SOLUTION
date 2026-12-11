import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnergyParticlesProps {
  active: boolean;
  origin?: [number, number, number];
  height?: number;
  color?: string;
}

export const EnergyParticles: React.FC<EnergyParticlesProps> = ({
  active,
  origin = [0, 0.1, 0.4],
  height = 0.65,
  color = '#39C95A'
}) => {
  const count = 24;
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        angle: (i / count) * Math.PI * 2,
        radius: 0.25 + (i % 3) * 0.18,
        phase: i / count
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    seeds.forEach((s, idx) => {
      const m = meshRefs.current[idx];
      if (!m) return;
      const progress = (t * 0.95 + s.phase) % 1;
      m.position.set(
        origin[0] + Math.cos(s.angle + t * 0.6) * s.radius * (1 - progress * 0.25),
        origin[1] + progress * height,
        origin[2] + Math.sin(s.angle + t * 0.6) * s.radius * (1 - progress * 0.25)
      );
      const scale = 0.7 + Math.sin(progress * Math.PI) * 0.6;
      m.scale.setScalar(scale);
    });
  });

  if (!active) return null;

  return (
    <group>
      {seeds.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
};
