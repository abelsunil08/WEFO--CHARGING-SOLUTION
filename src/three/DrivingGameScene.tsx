import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { WeatherMode } from '../data/assumptions';
import { SAMPLE_STOPS } from '../data/sampleStops';
import { ElectricBus } from './ElectricBus';
import { BusStop } from './BusStop';
import { WirelessCharging } from './WirelessCharging';
import { WeatherEffects } from './WeatherEffects';
import { createRoadMarkingsAlphaTexture, createPalmFrondTexture } from './busTextures';
import { ScannedFern, ScannedShrub } from './NatureAssets';

export interface DrivingInputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
}

export interface DrivingFrameSnapshot {
  distanceKm: number;
  speedKmh: number;
  lateralOffset: number;
  isOffRoad: boolean;
  isCharging: boolean;
  isRegenerating: boolean;
  nearbyStopNumber: number | null;
  inChargingBay: boolean;
}

interface DrivingGameSceneProps {
  isPlaying: boolean;
  weather: WeatherMode;
  inputRef: React.MutableRefObject<DrivingInputState>;
  busStateRef: React.MutableRefObject<{
    distanceKm: number;
    speedKmh: number;
    lateralOffset: number;
    isCharging: boolean;
    isRegenerating: boolean;
  }>;
  enabledStopMap: Record<string, boolean>;
  onPhysicsTick: (dtSec: number, snapshot: DrivingFrameSnapshot) => void;
}

const WORLD_UNITS_PER_KM = 24; // 28 km route = 672 world Z units

export function roadCenterXAtZ(z: number): number {
  return Math.sin(z * 0.045) * 4.2 + Math.cos(z * 0.02) * 1.8;
}

export function roadYAtDistanceKm(km: number): number {
  const maxKm = SAMPLE_STOPS[SAMPLE_STOPS.length - 1].kmMarker;
  const clamped = Math.max(0, Math.min(maxKm, km));
  for (let i = 0; i < SAMPLE_STOPS.length - 1; i++) {
    const a = SAMPLE_STOPS[i];
    const b = SAMPLE_STOPS[i + 1];
    if (clamped >= a.kmMarker && clamped <= b.kmMarker) {
      const t = (clamped - a.kmMarker) / Math.max(0.001, b.kmMarker - a.kmMarker);
      const elev = a.elevationM + (b.elevationM - a.elevationM) * t;
      return (elev - 45) * 0.028; // smooth visual hill scale
    }
  }
  return (SAMPLE_STOPS[SAMPLE_STOPS.length - 1].elevationM - 45) * 0.028;
}

const GameWorldContent: React.FC<DrivingGameSceneProps> = ({
  isPlaying,
  weather,
  inputRef,
  busStateRef,
  enabledStopMap,
  onPhysicsTick
}) => {
  const { camera } = useThree();
  const busGroupRef = useRef<THREE.Group>(null);
  const wheelAngleRef = useRef(0);
  const steerAngleRef = useRef(0);
  const hudAccumRef = useRef(0);

  const totalKm = SAMPLE_STOPS[SAMPLE_STOPS.length - 1].kmMarker;
  const totalZ = totalKm * WORLD_UNITS_PER_KM;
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
    const setup = (t: THREE.Texture, rx: number, ry: number, srgb = false) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    };
    setup(asphaltMaps[0], 1, 140, true);
    setup(asphaltMaps[1], 1, 140);
    setup(asphaltMaps[2], 1, 140);

    setup(terrainMaps[0], 28, 120, true);
    setup(terrainMaps[1], 28, 120);
    setup(terrainMaps[2], 28, 120);

    setup(concreteMaps[0], 1, 120, true);
    setup(concreteMaps[1], 1, 120);
    setup(concreteMaps[2], 1, 120);

    setup(barkMaps[0], 1, 5, true);
    setup(barkMaps[1], 1, 5);
  }, [asphaltMaps, terrainMaps, concreteMaps, barkMaps]);

  const markingsTex = useMemo(() => {
    const t = createRoadMarkingsAlphaTexture();
    t.repeat.set(1, 140);
    return t;
  }, []);
  const frondTex = useMemo(() => createPalmFrondTexture(), []);

  const { palmTrunkGeo, palmFrondGeo, frondAngles } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.18, 1.9, 0.1),
      new THREE.Vector3(0.45, 3.8, 0.22),
      new THREE.Vector3(0.55, 5.4, 0.28)
    ]);
    const trunk = new THREE.TubeGeometry(curve, 10, 0.13, 7, false);

    const fGeo = new THREE.PlaneGeometry(1.3, 2.5, 3, 6);
    fGeo.rotateX(-Math.PI / 2);
    fGeo.translate(0, 0, 1.22);
    const pos = fGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const x = pos.getX(i);
      const t = z / 2.5;
      pos.setY(i, Math.sin(t * Math.PI * 0.78) * 0.42 - t * t * 0.58 - Math.abs(x) * 0.12);
    }
    fGeo.computeVertexNormals();

    const angles = Array.from({ length: 10 }).map((_, i) => ({
      yaw: (i / 10) * Math.PI * 2 + (i % 2) * 0.15,
      pitch: i % 2 === 0 ? -0.14 : 0.16,
      scale: 0.85 + (i % 3) * 0.12
    }));

    return { palmTrunkGeo: trunk, palmFrondGeo: fGeo, frondAngles: angles };
  }, []);

  // Build continuous winding hill road ribbon + displaced Western Ghats terrain
  const { roadGeo, markingsGeo, shoulderLeftGeo, shoulderRightGeo, terrainGeo, trees } = useMemo(() => {
    const segs = 260;
    const halfW = 3.8;

    const buildRibbon = (offsetX: number, width: number, yBias: number) => {
      const pos: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      const zStart = 20;
      const zEnd = -(totalZ + 20);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = zStart + t * (zEnd - zStart);
        const km = Math.max(0, Math.min(totalKm, -z / WORLD_UNITS_PER_KM));
        const cx = roadCenterXAtZ(z) + offsetX;
        const cy = roadYAtDistanceKm(km) + yBias;

        pos.push(cx - width / 2, cy, z);
        pos.push(cx + width / 2, cy, z);
        uvs.push(0, t, 1, t);

        if (i < segs) {
          const b = i * 2;
          // Outward (+Y) upward triangle winding along -Z spline
          indices.push(b, b + 1, b + 2);
          indices.push(b + 1, b + 3, b + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(indices);
      g.computeVertexNormals();
      return g;
    };

    const tGeo = new THREE.PlaneGeometry(180, totalZ + 120, 48, 180);
    tGeo.rotateX(-Math.PI / 2);
    tGeo.translate(0, 0, -totalZ / 2);
    const tPos = tGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const km = Math.max(0, Math.min(totalKm, -z / WORLD_UNITS_PER_KM));
      const rx = roadCenterXAtZ(z);
      const ry = roadYAtDistanceKm(km);
      const dist = Math.abs(x - rx);
      const blend = Math.max(0, Math.min(1, (dist - 6.2) / 14));
      const ridge =
        Math.sin(x * 0.08 + z * 0.04) * 5.0 +
        Math.cos(x * 0.13 - z * 0.06) * 3.0;
      tPos.setY(i, ry - 0.15 + blend * (Math.abs(ridge) * 1.45 + dist * 0.12));
    }
    tGeo.computeVertexNormals();

    const treeItems: Array<{
      pos: [number, number, number];
      scale: number;
      rotationY: number;
      kind: 'palm' | 'banana' | 'shrub';
    }> = [];
    for (let i = 0; i < 120; i++) {
      const z = -(i / 120) * totalZ;
      const km = Math.abs(z) / WORLD_UNITS_PER_KM;
      const side = i % 2 === 0 ? -1 : 1;
      const cx = roadCenterXAtZ(z);
      const cy = roadYAtDistanceKm(km);
      const nearStop = SAMPLE_STOPS.some((s) => Math.abs(s.kmMarker - km) < 0.35);
      const offset = nearStop && side > 0 ? 11.8 : 6.4 + (i % 4) * 2.2;
      const kind: 'palm' | 'banana' | 'shrub' =
        i % 3 === 0 ? 'palm' : i % 3 === 1 ? 'banana' : 'shrub';
      treeItems.push({
        pos: [cx + side * offset, cy - 0.12, z],
        scale: kind === 'palm' ? 0.9 + (i % 3) * 0.18 : 1.05 + (i % 3) * 0.25,
        rotationY: (i * 1.17) % (Math.PI * 2),
        kind
      });
    }

    return {
      roadGeo: buildRibbon(0, halfW * 2, 0.03),
      markingsGeo: buildRibbon(0, halfW * 2, 0.045),
      shoulderLeftGeo: buildRibbon(-halfW - 0.35, 0.7, 0.09),
      shoulderRightGeo: buildRibbon(halfW + 0.35, 0.7, 0.09),
      terrainGeo: tGeo,
      trees: treeItems
    };
  }, [totalKm, totalZ]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const st = busStateRef.current;

    if (isPlaying) {
      const inp = inputRef.current;

      // Speed physics
      if (inp.accelerate) {
        st.speedKmh = Math.min(68, st.speedKmh + 26 * dt);
      } else if (inp.brake) {
        st.speedKmh = Math.max(0, st.speedKmh - 36 * dt);
      } else {
        // Natural rolling/grade drag
        st.speedKmh = Math.max(0, st.speedKmh - 5.5 * dt);
      }

      // Steering physics
      const steerFactor = Math.min(1, st.speedKmh / 16 + 0.25);
      if (inp.left) st.lateralOffset -= 4.2 * steerFactor * dt;
      if (inp.right) st.lateralOffset += 4.2 * steerFactor * dt;
      st.lateralOffset = Math.max(-4.6, Math.min(4.6, st.lateralOffset));

      // Advance along corridor (arcade-playable scale: 1s at 60km/h ≈ 0.22 km)
      const simKmAdvance = (st.speedKmh / 3600) * 13.5 * dt;
      st.distanceKm = Math.min(totalKm, st.distanceKm + simKmAdvance);
    }

    const z = -st.distanceKm * WORLD_UNITS_PER_KM;
    const roadX = roadCenterXAtZ(z);
    const roadY = roadYAtDistanceKm(st.distanceKm);
    const nextRoadX = roadCenterXAtZ(z - 1.5);
    const roadYaw = Math.atan2(nextRoadX - roadX, -1.5);

    const nextY = roadYAtDistanceKm(st.distanceKm + 0.08);
    const pitch = Math.atan2(nextY - roadY, 0.08 * WORLD_UNITS_PER_KM);

    const busWorldX = roadX + st.lateralOffset;
    const busWorldZ = z;

    if (isPlaying) {
      wheelAngleRef.current += ((st.speedKmh / 3.6) * dt) / 0.5;
      const targetSteer = inputRef.current.left ? 0.25 : inputRef.current.right ? -0.25 : 0;
      steerAngleRef.current += (targetSteer - steerAngleRef.current) * Math.min(1, dt * 8);
    }

    // roadYaw = atan2(dx, -1.5) is already ~PI, aligning bus +Z front forward along the -Z route!
    // (Adding +PI previously flipped the bus 360deg back to +Z so accelerating drove tail-first.)
    const yawWithSteer = roadYaw + steerAngleRef.current * 0.28 * Math.min(1, st.speedKmh / 24);
    const forwardX = Math.sin(roadYaw);
    const forwardZ = Math.cos(roadYaw);

    if (busGroupRef.current) {
      busGroupRef.current.position.set(busWorldX, roadY + 0.03, busWorldZ);
      busGroupRef.current.rotation.set(-pitch, yawWithSteer, 0, 'YXZ');
    }

    // Smooth Chase Camera positioned directly behind the bus (-forward) looking ahead (+forward)
    const camDist = 13.4;
    const camHeight = 5.0;
    const desiredCamX = busWorldX - forwardX * camDist;
    const desiredCamY = roadY + camHeight;
    const desiredCamZ = busWorldZ - forwardZ * camDist;

    camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), 0.14);
    camera.lookAt(roadX + st.lateralOffset * 0.55 + forwardX * 9.0, roadY + 1.5, busWorldZ + forwardZ * 9.0);

    // Check stop proximity & bay alignment
    const nearbyStop = SAMPLE_STOPS.find((s) => Math.abs(s.kmMarker - st.distanceKm) < 0.18);
    const inBay = !!nearbyStop && st.lateralOffset >= 0.4 && st.lateralOffset <= 3.6;
    const isOffRoad = Math.abs(st.lateralOffset) > 3.5;

    // Emit simulation tick at ~12 Hz to keep React HUD buttery smooth
    hudAccumRef.current += dt;
    if (isPlaying && hudAccumRef.current >= 0.08) {
      const stepDt = hudAccumRef.current;
      hudAccumRef.current = 0;
      onPhysicsTick(stepDt, {
        distanceKm: st.distanceKm,
        speedKmh: st.speedKmh,
        lateralOffset: st.lateralOffset,
        isOffRoad,
        isCharging: st.isCharging,
        isRegenerating: st.isRegenerating,
        nearbyStopNumber: nearbyStop ? nearbyStop.stopNumber : null,
        inChargingBay: inBay
      });
    }
  });

  const busZ = -busStateRef.current.distanceKm * WORLD_UNITS_PER_KM;

  return (
    <>
      <WeatherEffects weather={weather} timeOfDay="day" lowPerf={false} showSkyBackground={true} />

      {/* Sculpted Western Ghats Corridor Terrain (Poly Haven PBR) */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={terrainMaps[0]}
          normalMap={terrainMaps[1]}
          roughnessMap={terrainMaps[2]}
          color={weather === 'heavy_monsoon' ? '#8f9b8c' : '#b7c2b0'}
          roughness={0.94}
        />
      </mesh>

      {/* Road & Concrete Shoulders */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          map={asphaltMaps[0]}
          normalMap={asphaltMaps[1]}
          roughnessMap={asphaltMaps[2]}
          color={isWet ? '#7b8488' : '#b2b8b6'}
          roughness={isWet ? 0.16 : 0.78}
          metalness={isWet ? 0.35 : 0.06}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={markingsGeo}>
        <meshStandardMaterial
          map={markingsTex}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          roughness={0.62}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={shoulderLeftGeo} receiveShadow>
        <meshStandardMaterial
          map={concreteMaps[0]}
          normalMap={concreteMaps[1]}
          roughnessMap={concreteMaps[2]}
          color="#b2b5b1"
          roughness={0.86}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={shoulderRightGeo} receiveShadow>
        <meshStandardMaterial
          map={concreteMaps[0]}
          normalMap={concreteMaps[1]}
          roughnessMap={concreteMaps[2]}
          color="#b2b5b1"
          roughness={0.86}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Photorealistic Roadside Palms & Scanned Tropical Flora */}
      {trees.map((t, idx) => {
        if (Math.abs(t.pos[2] - busZ) >= 130) return null;
        if (t.kind === 'palm') {
          return (
            <group key={idx} position={t.pos} rotation={[0, t.rotationY, 0]} scale={t.scale}>
              <mesh geometry={palmTrunkGeo} castShadow receiveShadow>
                <meshStandardMaterial map={barkMaps[0]} normalMap={barkMaps[1]} roughness={0.92} />
              </mesh>
              <group position={[0.55, 5.4, 0.28]}>
                {frondAngles.map((f, fIdx) => (
                  <mesh
                    key={fIdx}
                    geometry={palmFrondGeo}
                    rotation={[f.pitch, f.yaw, 0]}
                    scale={f.scale}
                    castShadow
                  >
                    <meshStandardMaterial
                      map={frondTex}
                      alphaTest={0.42}
                      side={THREE.DoubleSide}
                      roughness={0.78}
                    />
                  </mesh>
                ))}
              </group>
            </group>
          );
        }
        if (t.kind === 'banana') {
          return (
            <ScannedFern
              key={idx}
              position={t.pos}
              rotationY={t.rotationY}
              scale={t.scale}
            />
          );
        }
        return <ScannedShrub key={idx} position={t.pos} rotationY={t.rotationY} scale={t.scale} />;
      })}

      {/* 8 Bus Stops with Solar Canopies & Ground Coils */}
      {SAMPLE_STOPS.map((stop) => {
        const sz = -stop.kmMarker * WORLD_UNITS_PER_KM;
        const sx = roadCenterXAtZ(sz) + 1.8; // right lane bay
        const sy = roadYAtDistanceKm(stop.kmMarker);
        const enabled = !!enabledStopMap[stop.id];
        const isHere = Math.abs(stop.kmMarker - busStateRef.current.distanceKm) < 0.18;
        const active = isHere && busStateRef.current.isCharging && enabled;
        return (
          <group key={stop.id} position={[sx, sy, sz]}>
            <BusStop
              position={[0, 0, 0]}
              isChargerEnabled={enabled}
              isChargingActive={active}
              isAligned={isHere && enabled}
              coilZ={-0.25}
            />
            {active && <WirelessCharging active={true} position={[0, 0.08, -0.25]} />}
          </group>
        );
      })}

      {/* Player-Controlled Unified CODE GAVA Electric Bus */}
      <group ref={busGroupRef}>
        <ElectricBus
          position={[0, 0, 0]}
          wheelAngleRef={wheelAngleRef}
          steerAngleRef={steerAngleRef}
          isMoving={isPlaying && busStateRef.current.speedKmh > 1}
          isCharging={busStateRef.current.isCharging}
          isRegenerating={busStateRef.current.isRegenerating}
          isBraking={inputRef.current.brake || busStateRef.current.isRegenerating}
          doorsOpenRatio={busStateRef.current.isCharging ? 0.85 : 0}
          wipersActive={weather === 'light_rain' || weather === 'heavy_monsoon'}
          headlightsOn={true}
          showCutawayInterior={false}
        />
      </group>
    </>
  );
};

export const DrivingGameScene: React.FC<DrivingGameSceneProps> = (props) => {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
      camera={{ position: [0, 5, 13.4], fov: 50 }}
    >
      <Suspense fallback={null}>
        <GameWorldContent {...props} />
      </Suspense>
    </Canvas>
  );
};
