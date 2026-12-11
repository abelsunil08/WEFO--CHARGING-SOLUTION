import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getCachedRouteSamples, getTerrainHeightAt } from '../../simulation/wefo/routeModel';

interface VegetationProps {
  simplified?: boolean;
}

export const Vegetation: React.FC<VegetationProps> = ({ simplified = false }) => {
  const palmCount = simplified ? 54 : 96;
  const frondsPerPalm = 7;
  const treeCount = simplified ? 95 : 175;

  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmFrondRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeCanopyRef = useRef<THREE.InstancedMesh>(null);

  const { palmData, treeData, roadsideBuildings } = useMemo(() => {
    const samples = getCachedRouteSamples(220);

    const isClearOfRoad = (x: number, z: number, minDist = 8.8) => {
      const minSq = minDist * minDist;
      for (let i = 0; i < samples.length; i++) {
        const dx = x - samples[i].x;
        const dz = z - samples[i].z;
        if (dx * dx + dz * dz < minSq) return false;
      }
      return true;
    };

    const seeded = (seed: number) => {
      const v = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return v - Math.floor(v);
    };

    const palms: { x: number; y: number; z: number; scale: number; rotY: number; tilt: number }[] = [];
    let attempt = 0;
    while (palms.length < palmCount && attempt < 950) {
      attempt++;
      const x = (seeded(attempt * 1.3) - 0.5) * 440;
      const z = (seeded(attempt * 2.7) - 0.5) * 400;
      if (!isClearOfRoad(x, z, 9.2)) continue;
      const y = getTerrainHeightAt(x, z, samples);
      palms.push({
        x,
        y,
        z,
        scale: 0.88 + seeded(attempt * 3.1) * 0.45,
        rotY: seeded(attempt * 4.9) * Math.PI * 2,
        tilt: (seeded(attempt * 5.3) - 0.5) * 0.14,
      });
    }

    const trees: { x: number; y: number; z: number; scale: number; rotY: number; tint: THREE.Color }[] = [];
    let tAttempt = 0;
    while (trees.length < treeCount && tAttempt < 1500) {
      tAttempt++;
      const x = (seeded(tAttempt * 3.7 + 100) - 0.5) * 480;
      const z = (seeded(tAttempt * 5.1 + 200) - 0.5) * 440;
      if (!isClearOfRoad(x, z, 9.4)) continue;
      const y = getTerrainHeightAt(x, z, samples);
      // Include occasional red-orange Gulmohar flowering trees seen in Reference Video 2 (00:10)
      const isFlowering = tAttempt % 16 === 0;
      const tint = isFlowering
        ? new THREE.Color('#c84d2c')
        : new THREE.Color('#2c5c28').lerp(
            new THREE.Color('#447934'),
            seeded(tAttempt * 7.3)
          );
      trees.push({
        x,
        y,
        z,
        scale: 0.8 + seeded(tAttempt * 6.1) * 0.65,
        rotY: seeded(tAttempt * 8.9) * Math.PI * 2,
        tint,
      });
    }

    const buildingCandidateCoords: [number, number, number][] = [
      [-148, 96, 0.35],
      [-112, 68, 0.48],
      [-55, 28, -0.4],
      [-135, -110, 0.6],
      [-65, -142, 0.25],
    ];
    const buildings = buildingCandidateCoords.map(([x, z, rot]) => ({
      x,
      y: getTerrainHeightAt(x, z, samples),
      z,
      rot,
    }));

    return { palmData: palms, treeData: trees, roadsideBuildings: buildings };
  }, [palmCount, treeCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (palmTrunkRef.current && palmFrondRef.current) {
      let frondIdx = 0;
      palmData.forEach((p, idx) => {
        const trunkH = 8.8 * p.scale;
        dummy.position.set(p.x, p.y + trunkH * 0.5, p.z);
        dummy.rotation.set(p.tilt, p.rotY, p.tilt * 0.4);
        dummy.scale.set(p.scale, p.scale, p.scale);
        dummy.updateMatrix();
        palmTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        // Multi-frond radiating coconut palm crown (matches Video 2 00:17 & 00:25)
        const crownX = p.x + Math.sin(p.tilt) * 0.65;
        const crownY = p.y + trunkH - 0.15;
        const crownZ = p.z;
        for (let f = 0; f < frondsPerPalm; f++) {
          const ang = p.rotY + (f / frondsPerPalm) * Math.PI * 2;
          dummy.position.set(
            crownX + Math.cos(ang) * 1.35 * p.scale,
            crownY + 0.15 * p.scale,
            crownZ + Math.sin(ang) * 1.35 * p.scale
          );
          dummy.rotation.set(0, -ang, -0.38);
          dummy.scale.set(p.scale * 2.6, p.scale * 0.12, p.scale * 0.65);
          dummy.updateMatrix();
          palmFrondRef.current!.setMatrixAt(frondIdx++, dummy.matrix);
        }
      });
      palmTrunkRef.current.instanceMatrix.needsUpdate = true;
      palmFrondRef.current.instanceMatrix.needsUpdate = true;
      palmTrunkRef.current.computeBoundingSphere();
      palmFrondRef.current.computeBoundingSphere();
    }

    if (treeTrunkRef.current && treeCanopyRef.current) {
      treeData.forEach((t, idx) => {
        dummy.position.set(t.x, t.y + 1.8 * t.scale, t.z);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        treeTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(t.x, t.y + 4.3 * t.scale, t.z);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.scale.set(t.scale * 1.35, t.scale * 1.05, t.scale * 1.35);
        dummy.updateMatrix();
        treeCanopyRef.current!.setMatrixAt(idx, dummy.matrix);
        treeCanopyRef.current!.setColorAt(idx, t.tint);
      });
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      treeCanopyRef.current.instanceMatrix.needsUpdate = true;
      if (treeCanopyRef.current.instanceColor) {
        treeCanopyRef.current.instanceColor.needsUpdate = true;
      }
      treeTrunkRef.current.computeBoundingSphere();
      treeCanopyRef.current.computeBoundingSphere();
    }
  }, [palmData, treeData]);

  return (
    <group name="kerala-vegetation">
      {/* Coconut Palms (Instanced Trunks + Multi-Frond Blades) */}
      <instancedMesh ref={palmTrunkRef} args={[undefined, undefined, palmData.length]} castShadow>
        <cylinderGeometry args={[0.13, 0.27, 8.8, 8]} />
        <meshStandardMaterial color="#63503d" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={palmFrondRef}
        args={[undefined, undefined, palmData.length * frondsPerPalm]}
        castShadow
      >
        <coneGeometry args={[0.65, 1.4, 4]} />
        <meshStandardMaterial color="#386b2d" roughness={0.8} />
      </instancedMesh>

      {/* Tropical Hill Canopy Trees & Gulmohar Accent Trees */}
      <instancedMesh ref={treeTrunkRef} args={[undefined, undefined, treeData.length]} castShadow>
        <cylinderGeometry args={[0.24, 0.38, 3.8, 7]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.94} />
      </instancedMesh>
      <instancedMesh
        ref={treeCanopyRef}
        args={[undefined, undefined, treeData.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[2.3, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>

      {/* Small Kerala Tiled-Roof Roadside Houses */}
      {roadsideBuildings.map((b, idx) => (
        <group key={idx} position={[b.x, b.y, b.z]} rotation={[0, b.rot, 0]}>
          <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 3.3, 5.2]} />
            <meshStandardMaterial color="#e8e4dc" roughness={0.85} />
          </mesh>
          <mesh position={[0, 4.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[5.1, 1.9, 4]} />
            <meshStandardMaterial color="#8f402a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.4, 2.63]}>
            <boxGeometry args={[2.2, 1.2, 0.08]} />
            <meshStandardMaterial color="#2c3338" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
