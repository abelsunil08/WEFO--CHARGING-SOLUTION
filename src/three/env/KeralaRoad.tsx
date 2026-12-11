import React, { useMemo } from 'react';
import * as THREE from 'three';
import { WeatherCondition, WEATHER_ASSUMPTIONS } from '../../simulation/wefo/assumptions';
import { ROUTE_CURVE_LENGTH_M, sampleRouteAt } from '../../simulation/wefo/routeModel';

interface KeralaRoadProps {
  weather: WeatherCondition;
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2b2d30';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.123) % 1;
    const px = Math.abs(x) * 512;
    const py = Math.abs(y) * 512;
    const v = 36 + (i % 24);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
    ctx.fillRect(px, py, 2, 2);
  }

  // Crisp white solid edge lines (matching Reference Video 2 00:18-00:34)
  ctx.fillStyle = '#e6eaee';
  ctx.fillRect(14, 0, 11, 512);
  ctx.fillRect(487, 0, 11, 512);

  // White dashed center lane divider (matching Reference Video 2 00:19)
  ctx.fillStyle = '#e6eaee';
  for (let y = 16; y < 512; y += 96) {
    ctx.fillRect(252, y, 8, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, Math.round(ROUTE_CURVE_LENGTH_M / 12));
  tex.anisotropy = 8;
  return tex;
}

function createStripedCurbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    ctx.fillStyle = (y / step) % 2 === 0 ? '#e8ecee' : '#1d1f21';
    ctx.fillRect(0, y, 128, step);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, Math.round(ROUTE_CURVE_LENGTH_M / 10));
  return tex;
}

export const KeralaRoad: React.FC<KeralaRoadProps> = ({ weather }) => {
  const asphaltTex = useMemo(() => createAsphaltTexture(), []);
  const stripedCurbTex = useMemo(() => createStripedCurbTexture(), []);
  const weatherCfg = WEATHER_ASSUMPTIONS[weather];

  const {
    roadGeo,
    curbLeftGeo,
    curbRightGeo,
    guardrailPosts,
    utilityPoles,
    powerLineGeo,
    streetlightTransforms,
    chevronTransforms,
  } = useMemo(() => {
    const segments = 260;
    const halfWidth = 3.85;
    const curbWidth = 0.62;

    const roadPositions: number[] = [];
    const roadUvs: number[] = [];
    const roadIndices: number[] = [];

    const curbLPos: number[] = [];
    const curbLUvs: number[] = [];
    const curbLIdx: number[] = [];
    const curbRPos: number[] = [];
    const curbRUvs: number[] = [];
    const curbRIdx: number[] = [];

    const guardPosts: { pos: [number, number, number]; rotY: number }[] = [];
    const poles: { pos: [number, number, number]; rotY: number }[] = [];
    const wirePtsA: THREE.Vector3[] = [];
    const wirePtsB: THREE.Vector3[] = [];
    const lights: { pos: [number, number, number]; rotY: number }[] = [];
    const chevrons: { pos: [number, number, number]; rotY: number }[] = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const s = sampleRouteAt(t);
      const left = s.right.clone().negate();

      const pL = s.position.clone().addScaledVector(left, halfWidth);
      const pR = s.position.clone().addScaledVector(left, -halfWidth);

      roadPositions.push(pL.x, pL.y + 0.02, pL.z);
      roadPositions.push(pR.x, pR.y + 0.02, pR.z);
      roadUvs.push(0, t, 1, t);

      const cLInner = s.position.clone().addScaledVector(left, halfWidth);
      const cLOuter = s.position.clone().addScaledVector(left, halfWidth + curbWidth);
      curbLPos.push(cLInner.x, cLInner.y + 0.09, cLInner.z);
      curbLPos.push(cLOuter.x, cLOuter.y + 0.09, cLOuter.z);
      curbLUvs.push(0, t, 1, t);

      const cRInner = s.position.clone().addScaledVector(left, -halfWidth);
      const cROuter = s.position.clone().addScaledVector(left, -halfWidth - curbWidth);
      curbRPos.push(cROuter.x, cROuter.y + 0.09, cROuter.z);
      curbRPos.push(cRInner.x, cRInner.y + 0.09, cRInner.z);
      curbRUvs.push(0, t, 1, t);

      if (i < segments) {
        const base = i * 2;
        roadIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        curbLIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        curbRIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }

      const heading = Math.atan2(s.tangent.x, s.tangent.z);

      // Guardrail posts along steep left outer shoulder
      if (i % 4 === 0 && i > 4 && i < segments - 4) {
        const postPos = s.position.clone().addScaledVector(left, halfWidth + 0.48);
        guardPosts.push({ pos: [postPos.x, postPos.y, postPos.z], rotY: heading });
      }

      // Kerala roadside utility poles & overhead power cables (matches Video 2 00:17-00:26 & 00:38)
      if (i % 14 === 0 && i > 2 && i < segments - 2) {
        const polePos = s.position.clone().addScaledVector(left, -(halfWidth + 1.35));
        poles.push({ pos: [polePos.x, polePos.y, polePos.z], rotY: heading });
        wirePtsA.push(
          polePos.clone().add(new THREE.Vector3(0, 6.2, 0)).addScaledVector(left, 0.35)
        );
        wirePtsB.push(
          polePos.clone().add(new THREE.Vector3(0, 6.2, 0)).addScaledVector(left, -0.35)
        );
      }

      // Solar streetlights
      if (i % 16 === 8) {
        const lPos = s.position.clone().addScaledVector(left, -(halfWidth + 0.65));
        lights.push({ pos: [lPos.x, lPos.y, lPos.z], rotY: heading });
      }

      // Curve warning signs
      if (Math.abs(s.curvature) > 0.008 && i % 11 === 0) {
        const signSide = s.curvature > 0 ? 1 : -1;
        const signPos = s.position.clone().addScaledVector(left, signSide * (halfWidth + 0.95));
        chevrons.push({
          pos: [signPos.x, signPos.y, signPos.z],
          rotY: heading + (signSide > 0 ? -0.4 : 0.4),
        });
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
    rGeo.setIndex(roadIndices);
    rGeo.computeVertexNormals();

    const cLGeo = new THREE.BufferGeometry();
    cLGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbLPos, 3));
    cLGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curbLUvs, 2));
    cLGeo.setIndex(curbLIdx);
    cLGeo.computeVertexNormals();

    const cRGeo = new THREE.BufferGeometry();
    cRGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbRPos, 3));
    cRGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curbRUvs, 2));
    cRGeo.setIndex(curbRIdx);
    cRGeo.computeVertexNormals();

    // Overhead power lines geometry
    const wireVerts: number[] = [];
    for (let k = 0; k < wirePtsA.length - 1; k++) {
      wireVerts.push(
        wirePtsA[k].x, wirePtsA[k].y, wirePtsA[k].z,
        wirePtsA[k + 1].x, wirePtsA[k + 1].y, wirePtsA[k + 1].z,
        wirePtsB[k].x, wirePtsB[k].y, wirePtsB[k].z,
        wirePtsB[k + 1].x, wirePtsB[k + 1].y, wirePtsB[k + 1].z
      );
    }
    const pLineGeo = new THREE.BufferGeometry();
    pLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireVerts, 3));

    return {
      roadGeo: rGeo,
      curbLeftGeo: cLGeo,
      curbRightGeo: cRGeo,
      guardrailPosts: guardPosts,
      utilityPoles: poles,
      powerLineGeo: pLineGeo,
      streetlightTransforms: lights,
      chevronTransforms: chevrons,
    };
  }, []);

  return (
    <group name="kerala-road">
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={asphaltTex}
          roughness={weatherCfg.roadRoughness}
          metalness={weather === 'monsoon' ? 0.28 : 0.05}
        />
      </mesh>

      {/* Black & White Painted Indian Highway Curbs (matches Reference Video 2 00:01-00:09) */}
      <mesh geometry={curbLeftGeo} receiveShadow>
        <meshStandardMaterial map={stripedCurbTex} roughness={0.82} />
      </mesh>
      <mesh geometry={curbRightGeo} receiveShadow>
        <meshStandardMaterial map={stripedCurbTex} roughness={0.82} />
      </mesh>

      {/* W-Beam Guardrails */}
      {guardrailPosts.map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rotY, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.1, 0.84, 0.1]} />
            <meshStandardMaterial color="#8c9298" roughness={0.5} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <boxGeometry args={[0.08, 0.24, 3.6]} />
            <meshStandardMaterial color="#b4bac0" roughness={0.42} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Roadside Utility Poles & Overhead Power Lines (Reference Video 2 00:17-00:26 & 00:38) */}
      {utilityPoles.map((p, idx) => (
        <group key={idx} position={p.pos} rotation={[0, p.rotY, 0]}>
          <mesh position={[0, 3.25, 0]} castShadow>
            <boxGeometry args={[0.16, 6.5, 0.16]} />
            <meshStandardMaterial color="#8d9194" roughness={0.82} />
          </mesh>
          <mesh position={[0, 6.2, 0]}>
            <boxGeometry args={[1.05, 0.08, 0.08]} />
            <meshStandardMaterial color="#4a4f54" metalness={0.6} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <lineSegments geometry={powerLineGeo}>
        <lineBasicMaterial color="#1f2124" transparent opacity={0.72} />
      </lineSegments>

      {/* Solar Streetlights */}
      {streetlightTransforms.map((l, idx) => (
        <group key={idx} position={l.pos} rotation={[0, l.rotY, 0]}>
          <mesh position={[0, 2.9, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 5.8, 10]} />
            <meshStandardMaterial color="#3c4247" roughness={0.45} metalness={0.7} />
          </mesh>
          <mesh position={[0.65, 5.65, 0]} rotation={[0, 0, 0.18]}>
            <boxGeometry args={[1.4, 0.07, 0.07]} />
            <meshStandardMaterial color="#3c4247" roughness={0.45} metalness={0.7} />
          </mesh>
          <mesh position={[1.2, 5.5, 0]}>
            <boxGeometry args={[0.45, 0.08, 0.22]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fff3d6"
              emissiveIntensity={weather === 'monsoon' || weather === 'cloudy' ? 1.8 : 0.45}
            />
          </mesh>
          <mesh position={[-0.1, 5.95, 0]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.68, 0.04, 0.48]} />
            <meshStandardMaterial color="#182a42" roughness={0.25} metalness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Curve Warning Signs */}
      {chevronTransforms.map((c, idx) => (
        <group key={idx} position={c.pos} rotation={[0, c.rotY, 0]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.8, 8]} />
            <meshStandardMaterial color="#555" metalness={0.6} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <boxGeometry args={[0.55, 0.45, 0.04]} />
            <meshStandardMaterial color="#e5a922" roughness={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
