import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCachedRouteSamples, getTerrainHeightAt } from '../../simulation/wefo/routeModel';

export const Terrain: React.FC = () => {
  const { terrainGeo, distantHills } = useMemo(() => {
    const size = 660;
    const segments = 136;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const samples = getCachedRouteSamples(260);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeightAt(x, z, samples);
      pos.setY(i, y);

      const n = Math.sin(x * 0.09) * Math.cos(z * 0.08);
      // Warm olive-green & mossy Western Ghats hillside palette matching Reference Video 2
      if (y < 3) {
        color.set('#314b27').lerp(new THREE.Color('#425e30'), n * 0.5 + 0.5);
      } else if (y < 16) {
        color.set('#39562a').lerp(new THREE.Color('#4c6833'), n * 0.5 + 0.5);
      } else {
        color.set('#3f5830').lerp(new THREE.Color('#576841'), n * 0.5 + 0.5);
      }

      // Earthy laterite / roadside hill-cut bank tint matching Reference Video 2 (00:31 & 00:38)
      const bankPatch = Math.sin(x * 0.042 - z * 0.036);
      if (bankPatch > 0.52) {
        color.lerp(new THREE.Color('#5f4931'), 0.42);
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const hills: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const dist = 335 + (i % 3) * 45;
      hills.push({
        x: Math.cos(ang) * dist,
        y: -8,
        z: Math.sin(ang) * dist,
        sx: 115 + (i % 4) * 28,
        sy: 54 + (i % 3) * 26,
        sz: 95 + (i % 2) * 25,
        rot: ang,
      });
    }

    return { terrainGeo: geo, distantHills: hills };
  }, []);

  return (
    <group name="kerala-terrain">
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
      </mesh>

      {distantHills.map((h, idx) => (
        <mesh
          key={idx}
          position={[h.x, h.y, h.z]}
          rotation={[0, h.rot, 0]}
          scale={[h.sx, h.sy, h.sz]}
        >
          <coneGeometry args={[1, 1, 7]} />
          <meshStandardMaterial color="#314732" roughness={0.95} metalness={0} />
        </mesh>
      ))}
    </group>
  );
};
