import React, { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { WeatherMode } from '../data/assumptions';
import {
  createRoadMarkingsAlphaTexture,
  createPalmFrondTexture,
  createBarrierStripeTexture
} from './busTextures';
import {
  ScannedFern,
  ScannedShrub,
  ScannedStreetLamp
} from './NatureAssets';

interface TerrainProps {
  weather: WeatherMode;
  lowPerf?: boolean;
}

export function getRoadCenterX(z: number): number {
  return Math.sin(z * 0.075) * 2.8;
}

export function getRoadElevationY(z: number): number {
  return Math.sin(z * 0.055) * 0.65;
}

/**
 * Organic Coconut Palm constructed from a curved Catmull-Rom trunk (Poly Haven bark PBR)
 * and 12 arching botanical alpha-cutout pinnate fronds (zero cones or spheres).
 */
const CoconutPalm: React.FC<{
  position: [number, number, number];
  height?: number;
  leanX?: number;
  leanZ?: number;
  rotationY?: number;
  barkDiff: THREE.Texture;
  barkNor: THREE.Texture;
  frondTex: THREE.Texture;
}> = ({
  position,
  height = 6.2,
  leanX = 0.45,
  leanZ = 0.25,
  rotationY = 0,
  barkDiff,
  barkNor,
  frondTex
}) => {
  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.35, height * 0.35, leanZ * 0.3),
      new THREE.Vector3(leanX * 0.85, height * 0.72, leanZ * 0.7),
      new THREE.Vector3(leanX, height, leanZ)
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.14, 8, false);
  }, [height, leanX, leanZ]);

  const frondGeo = useMemo(() => {
    // Gently arched frond card (pivot at base z=0, extending +z to 2.6m)
    const g = new THREE.PlaneGeometry(1.45, 2.75, 4, 8);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, 1.35);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const x = pos.getX(i);
      const t = z / 2.75;
      // Arch up then droop naturally + slight V-cup along midrib
      const archY = Math.sin(t * Math.PI * 0.78) * 0.48 - t * t * 0.65 - Math.abs(x) * 0.14;
      pos.setY(i, archY);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  const fronds = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        yaw: (i / 12) * Math.PI * 2 + (i % 2) * 0.2,
        pitch: i % 3 === 0 ? -0.18 : i % 3 === 1 ? 0.08 : 0.28,
        scale: 0.85 + (i % 3) * 0.12
      })),
    []
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={trunkGeo} castShadow receiveShadow>
        <meshStandardMaterial map={barkDiff} normalMap={barkNor} roughness={0.92} />
      </mesh>
      <group position={[leanX, height, leanZ]}>
        {fronds.map((f, idx) => (
          <mesh
            key={idx}
            geometry={frondGeo}
            rotation={[f.pitch, f.yaw, 0]}
            scale={f.scale}
            castShadow
          >
            <meshStandardMaterial
              map={frondTex}
              alphaTest={0.42}
              side={THREE.DoubleSide}
              roughness={0.78}
              metalness={0.02}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Realistic Kerala Hill Corridor Terrain using Poly Haven CC0 PBR textures & scanned GLTF flora.
 */
export const Terrain: React.FC<TerrainProps> = ({ weather, lowPerf = false }) => {
  const isWet = weather === 'light_rain' || weather === 'heavy_monsoon';

  const asphaltMaps = useTexture([
    '/textures/asphalt/diff.jpg',
    '/textures/asphalt/nor.jpg',
    '/textures/asphalt/rough.jpg'
  ]);
  const terrainMaps = useTexture([
    '/textures/terrain/diff.jpg',
    '/textures/terrain/nor.jpg',
    '/textures/terrain/rough.jpg'
  ]);
  const concreteMaps = useTexture([
    '/textures/concrete/diff.jpg',
    '/textures/concrete/nor.jpg',
    '/textures/concrete/rough.jpg'
  ]);
  const barkMaps = useTexture(['/textures/bark/diff.jpg', '/textures/bark/nor.jpg']);

  useMemo(() => {
    const setupRepeat = (tex: THREE.Texture, rx: number, ry: number, srgb = false) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = 8;
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    };
    setupRepeat(asphaltMaps[0], 2, 18, true);
    setupRepeat(asphaltMaps[1], 2, 18);
    setupRepeat(asphaltMaps[2], 2, 18);

    setupRepeat(terrainMaps[0], 24, 24, true);
    setupRepeat(terrainMaps[1], 24, 24);
    setupRepeat(terrainMaps[2], 24, 24);

    setupRepeat(concreteMaps[0], 2, 10, true);
    setupRepeat(concreteMaps[1], 2, 10);
    setupRepeat(concreteMaps[2], 2, 10);

    setupRepeat(barkMaps[0], 1, 6, true);
    setupRepeat(barkMaps[1], 1, 6);
  }, [asphaltMaps, terrainMaps, concreteMaps, barkMaps]);

  const markingsTex = useMemo(() => createRoadMarkingsAlphaTexture(), []);
  const frondTex = useMemo(() => createPalmFrondTexture(), []);
  const barrierTex = useMemo(() => createBarrierStripeTexture(), []);

  // Natural multi-ridge Western Ghats hillside geometry
  const mountainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(220, 220, 88, 88);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const roadX = getRoadCenterX(z);
      const roadY = getRoadElevationY(z);
      const dist = Math.abs(x - roadX);

      const blend = Math.max(0, Math.min(1, (dist - 7.5) / 18));
      const ridge =
        Math.sin(x * 0.055 + z * 0.04) * 5.2 +
        Math.cos(x * 0.11 - z * 0.065) * 2.8 +
        Math.sin(z * 0.03) * 3.4;
      const elevation = roadY - 0.22 + blend * (Math.abs(ridge) * 1.35 + dist * 0.16);
      pos.setY(i, elevation);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const { roadGeo, markingsGeo, curbLeftGeo, curbRightGeo, drainLeftGeo } = useMemo(() => {
    const segments = 76;
    const zMin = -48;
    const zMax = 48;
    const halfWidth = 3.85;

    const buildRibbon = (offsetX: number, width: number, yBias: number) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const z = zMin + t * (zMax - zMin);
        const cx = getRoadCenterX(z) + offsetX;
        const cy = getRoadElevationY(z) + yBias;

        positions.push(cx - width / 2, cy, z);
        positions.push(cx + width / 2, cy, z);
        uvs.push(0, t, 1, t);

        if (i < segments) {
          const base = i * 2;
          indices.push(base, base + 2, base + 1);
          indices.push(base + 1, base + 2, base + 3);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    return {
      roadGeo: buildRibbon(0, halfWidth * 2, 0.03),
      markingsGeo: buildRibbon(0, halfWidth * 2, 0.045),
      curbLeftGeo: buildRibbon(-halfWidth - 0.3, 0.6, 0.1),
      curbRightGeo: buildRibbon(halfWidth + 0.3, 0.6, 0.1),
      drainLeftGeo: buildRibbon(-halfWidth - 0.9, 0.65, -0.02)
    };
  }, []);

  const palms = useMemo(
    () => [
      { pos: [getRoadCenterX(-26) - 9.5, getRoadElevationY(-26), -26] as [number, number, number], h: 7.4, lx: 0.7, lz: 0.3, r: 0.4 },
      { pos: [getRoadCenterX(-16) - 11.2, getRoadElevationY(-16), -16] as [number, number, number], h: 6.5, lx: -0.5, lz: 0.4, r: 1.8 },
      { pos: [getRoadCenterX(-18) + 12.0, getRoadElevationY(-18), -18] as [number, number, number], h: 8.1, lx: -0.6, lz: -0.3, r: 2.5 },
      { pos: [getRoadCenterX(14) + 11.5, getRoadElevationY(14), 14] as [number, number, number], h: 6.8, lx: 0.4, lz: -0.5, r: 1.1 },
      { pos: [getRoadCenterX(18) - 9.8, getRoadElevationY(18), 18] as [number, number, number], h: 7.7, lx: 0.5, lz: 0.4, r: 3.1 },
      { pos: [getRoadCenterX(-30) + 13.5, getRoadElevationY(-30), -30] as [number, number, number], h: 7.0, lx: -0.7, lz: 0.2, r: 4.0 }
    ],
    []
  );

  return (
    <group>
      {/* Real Poly Haven Grass & Granite Mountain Hillside */}
      <mesh geometry={mountainGeo} receiveShadow>
        <meshStandardMaterial
          map={terrainMaps[0]}
          normalMap={terrainMaps[1]}
          roughnessMap={terrainMaps[2]}
          color="#a8b59f"
          roughness={0.92}
        />
      </mesh>

      {/* Real Poly Haven Asphalt Highway */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={asphaltMaps[0]}
          normalMap={asphaltMaps[1]}
          roughnessMap={asphaltMaps[2]}
          color={isWet ? '#727a80' : '#b8bec2'}
          roughness={isWet ? 0.22 : 0.82}
          metalness={isWet ? 0.35 : 0.05}
        />
      </mesh>

      {/* Crisp Road Edge & Center Markings */}
      <mesh geometry={markingsGeo}>
        <meshStandardMaterial
          map={markingsTex}
          transparent
          roughness={0.65}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Real Concrete Curbs & Drainage Gutters */}
      <mesh geometry={curbLeftGeo} receiveShadow>
        <meshStandardMaterial
          map={concreteMaps[0]}
          normalMap={concreteMaps[1]}
          roughnessMap={concreteMaps[2]}
          color="#b8bcb8"
          roughness={0.85}
        />
      </mesh>
      <mesh geometry={curbRightGeo} receiveShadow>
        <meshStandardMaterial
          map={concreteMaps[0]}
          normalMap={concreteMaps[1]}
          roughnessMap={concreteMaps[2]}
          color="#b8bcb8"
          roughness={0.85}
        />
      </mesh>
      <mesh geometry={drainLeftGeo} receiveShadow>
        <meshStandardMaterial map={concreteMaps[0]} color="#8f9490" roughness={0.9} />
      </mesh>

      {/* Painted Kerala Highway Guard Barriers */}
      {[-28, -22, -16, -10, 12, 18, 24].map((z, idx) => (
        <mesh
          key={`bar-${idx}`}
          position={[getRoadCenterX(z) - 4.45, getRoadElevationY(z) + 0.32, z]}
          rotation={[0, Math.atan2(getRoadCenterX(z + 0.5) - getRoadCenterX(z), 0.5), 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.32, 0.56, 3.6]} />
          <meshStandardMaterial map={barrierTex} roughness={0.78} />
        </mesh>
      ))}

      {/* Real Scanned Streetlights */}
      {!lowPerf &&
        [-22, -10, 12, 24].map((z, i) => (
          <ScannedStreetLamp
            key={`sl-${i}`}
            position={[getRoadCenterX(z) - 4.6, getRoadElevationY(z), z]}
            rotationY={Math.PI / 2}
            scale={0.78}
          />
        ))}

      {/* Organic Curved Coconut Palms */}
      {palms.map((p, i) => (
        <CoconutPalm
          key={`palm-${i}`}
          position={p.pos}
          height={p.h}
          leanX={p.lx}
          leanZ={p.lz}
          rotationY={p.r}
          barkDiff={barkMaps[0]}
          barkNor={barkMaps[1]}
          frondTex={frondTex}
        />
      ))}

      {/* Natural Photogrammetry-Scanned Kerala Roadside Ferns & Shrubs (Proportionally Scaled) */}
      {!lowPerf && (
        <>
          <ScannedShrub
            position={[getRoadCenterX(-20) - 6.6, getRoadElevationY(-20), -20]}
            rotationY={1.1}
            scale={1.15}
          />
          <ScannedShrub
            position={[getRoadCenterX(-14) + 8.6, getRoadElevationY(-14), -14]}
            rotationY={2.4}
            scale={1.1}
          />
          <ScannedShrub
            position={[getRoadCenterX(16) - 6.7, getRoadElevationY(16), 16]}
            rotationY={0.4}
            scale={1.2}
          />
          <ScannedShrub
            position={[getRoadCenterX(20) + 8.8, getRoadElevationY(20), 20]}
            rotationY={1.9}
            scale={1.05}
          />

          <ScannedFern
            position={[getRoadCenterX(-6) - 5.9, getRoadElevationY(-6), -6]}
            rotationY={0.5}
            scale={1.15}
          />
          <ScannedFern
            position={[getRoadCenterX(7) - 5.8, getRoadElevationY(7), 7]}
            rotationY={1.7}
            scale={1.25}
          />
          <ScannedFern
            position={[getRoadCenterX(-10) + 7.2, getRoadElevationY(-10), -10]}
            rotationY={2.9}
            scale={1.1}
          />
          <ScannedFern
            position={[getRoadCenterX(-17) - 6.4, getRoadElevationY(-17), -17]}
            rotationY={2.1}
            scale={1.2}
          />
        </>
      )}

      {/* Kerala State Highway Roadside Transit Signs */}
      {[
        { z: -9.5, side: 1, title: 'WPT BAY' },
        { z: 12.5, side: -1, title: 'HILL 6%' }
      ].map((sign, si) => (
        <group
          key={`sign-${si}`}
          position={[
            getRoadCenterX(sign.z) + sign.side * 5.1,
            getRoadElevationY(sign.z),
            sign.z
          ]}
        >
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 2.7, 10]} />
            <meshStandardMaterial color="#8f9492" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 2.45, 0]} castShadow>
            <boxGeometry args={[0.85, 0.56, 0.04]} />
            <meshStandardMaterial color="#1f6b3a" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Kerala Roadside Concrete/Tiled Structures */}
      {[
        { pos: [getRoadCenterX(-22) - 11.2, getRoadElevationY(-22) + 1.5, -22] as [number, number, number], size: [5.0, 3.0, 6.2] as [number, number, number] },
        { pos: [getRoadCenterX(20) + 12.2, getRoadElevationY(20) + 1.6, 20] as [number, number, number], size: [5.2, 3.2, 5.6] as [number, number, number] }
      ].map((b, i) => (
        <group key={`bldg-${i}`} position={b.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color="#d8d2c7" roughness={0.88} />
          </mesh>
          <mesh position={[0, b.size[1] / 2 + 0.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[Math.max(b.size[0], b.size[2]) * 0.76, 1.35, 4]} />
            <meshStandardMaterial color="#7e4232" roughness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
