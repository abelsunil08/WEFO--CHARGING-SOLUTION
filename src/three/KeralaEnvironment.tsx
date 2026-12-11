import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { WeatherMode, TimeOfDay } from '../data/assumptions';
import { Terrain, getRoadCenterX, getRoadElevationY } from './Terrain';
import { ElectricBus } from './ElectricBus';
import { BusStop } from './BusStop';
import { WirelessCharging } from './WirelessCharging';
import { WeatherEffects } from './WeatherEffects';
import { SceneFallback2D } from './SceneFallback2D';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import {
  Layers,
  Gauge,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Eye,
  Camera,
  SlidersHorizontal
} from 'lucide-react';

export type CameraPreset = 'hero' | 'front' | 'side' | 'top' | 'cutaway';

interface KeralaEnvironmentProps {
  weather?: WeatherMode;
  initialWeather?: WeatherMode;
  onWeatherChange?: (w: WeatherMode) => void;
  timeOfDay?: TimeOfDay;
  initialTimeOfDay?: TimeOfDay;
  onTimeOfDayChange?: (t: TimeOfDay) => void;
  isMoving?: boolean;
  isCharging?: boolean;
  isRegenerating?: boolean;
  busProgressRatio?: number;
  gradientPct?: number;
  showWeatherControls?: boolean;
  showCameraBar?: boolean;
  heightClass?: string;
  initialCutaway?: boolean;
  minimalHeroMode?: boolean;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  // Showcases full 12m CODE GAVA white-and-black bus, solar shelter, and Kerala sky/hills
  hero: { pos: [-10.8, 2.65, 13.4], target: [1.5, 1.7, 0.4], label: '3/4 Hero' },
  front: { pos: [1.45, 2.05, 14.2], target: [1.45, 1.75, 0.5], label: 'Front' },
  side: { pos: [-13.2, 2.15, 0.2], target: [1.2, 1.6, 0], label: 'Side' },
  top: { pos: [1.4, 21.0, 3.2], target: [1.4, 0.5, 0], label: 'Top' },
  cutaway: { pos: [-5.8, 1.4, 3.6], target: [1.4, 0.7, 0.25], label: 'Coil Cutaway' }
};

const CameraRig: React.FC<{
  preset: CameraPreset;
  resetTick: number;
  subtleDrift: boolean;
}> = ({ preset, resetTick, subtleDrift }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));
  const desiredTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));
  const transitioningRef = useRef(true);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPosRef.current.set(...cfg.pos);
    desiredTargetRef.current.set(...cfg.target);
    transitioningRef.current = true;
  }, [preset, resetTick]);

  useFrame(({ clock }, delta) => {
    if (!controlsRef.current) return;
    if (transitioningRef.current) {
      const alpha = Math.min(1, delta * 4.5);
      camera.position.lerp(desiredPosRef.current, alpha);
      controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
      if (camera.position.distanceTo(desiredPosRef.current) < 0.05) {
        transitioningRef.current = false;
      }
    } else if (subtleDrift && preset === 'hero') {
      const t = clock.getElapsedTime();
      camera.position.x = CAMERA_PRESETS.hero.pos[0] + Math.sin(t * 0.24) * 0.45;
      camera.position.y = CAMERA_PRESETS.hero.pos[1] + Math.cos(t * 0.18) * 0.08;
    }
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={4.5}
      maxDistance={32}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
};

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const KeralaEnvironment: React.FC<KeralaEnvironmentProps> = ({
  weather: controlledWeather,
  initialWeather = 'sunny',
  onWeatherChange,
  timeOfDay: controlledTime,
  initialTimeOfDay = 'day',
  onTimeOfDayChange,
  isMoving = false,
  isCharging = true,
  isRegenerating = false,
  busProgressRatio = 0.5,
  gradientPct = 4.2,
  showWeatherControls = true,
  showCameraBar = true,
  heightClass = 'h-[480px] sm:h-[580px]',
  initialCutaway = false,
  minimalHeroMode = false
}) => {
  const [internalWeather, setInternalWeather] = useState<WeatherMode>(initialWeather);
  const [internalTime, setInternalTime] = useState<TimeOfDay>(initialTimeOfDay);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [use2DMode, setUse2DMode] = useState(false);
  const [lowPerf, setLowPerf] = useState(false);
  const [cutawayMode, setCutawayMode] = useState(initialCutaway);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [resetTick, setResetTick] = useState(0);

  useEffect(() => {
    const ok = detectWebGL();
    setWebglAvailable(ok);
    if (!ok) setUse2DMode(true);
  }, []);

  const weather = controlledWeather ?? internalWeather;
  const timeOfDay = controlledTime ?? internalTime;

  const setWeather = (w: WeatherMode) => {
    setInternalWeather(w);
    onWeatherChange?.(w);
  };

  const setTime = (t: TimeOfDay) => {
    setInternalTime(t);
    onTimeOfDayChange?.(t);
  };

  const busZ = isCharging ? 0 : -16 + busProgressRatio * 32;
  const busYaw = Math.atan2(getRoadCenterX(busZ + 0.5) - getRoadCenterX(busZ), 0.5);
  const curbRightX = Math.cos(busYaw);
  const curbRightZ = -Math.sin(busYaw);
  // Place bus flush on right boarding lane (+1.45m from centerline) & y + 0.03 asphalt surface
  const busX = getRoadCenterX(busZ) + curbRightX * 1.45;
  const busZAligned = busZ + curbRightZ * 1.45;
  const busY = getRoadElevationY(busZ) + 0.03;
  const nextBusY = getRoadElevationY(busZ + 0.6) + 0.03;
  const busSlopePitch = -Math.atan2(nextBusY - busY, 0.6);

  return (
    <div className="space-y-3">
      {/* Full Technical Controls Bar (Shown ONLY in dedicated Live Journey / Explorer, NOT on Homepage Hero) */}
      {!minimalHeroMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/15 bg-[#1e201f] px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {showWeatherControls && (
              <>
                {(
                  [
                    { id: 'sunny', label: 'Sunny', icon: Sun },
                    { id: 'cloudy', label: 'Cloudy', icon: Cloud },
                    { id: 'light_rain', label: 'Rain', icon: CloudRain },
                    { id: 'heavy_monsoon', label: 'Monsoon', icon: CloudLightning }
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = weather === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWeather(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                        active
                          ? 'bg-[#39C95A] text-[#171717] font-bold'
                          : 'bg-[#252827] text-[#E5E5E5] hover:bg-[#2f3331] border border-white/10'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                })}

                <span className="mx-0.5 text-white/25 hidden sm:inline">|</span>

                {(['day', 'sunset', 'night'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(t)}
                    className={`rounded px-2.5 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                      timeOfDay === t
                        ? 'border border-[#39C95A] text-[#39C95A] bg-[#39C95A]/15 font-bold'
                        : 'bg-[#252827] text-[#E5E5E5] hover:bg-[#2f3331] border border-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {showCameraBar && !use2DMode && (
              <div className="flex flex-wrap items-center gap-1">
                {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setCameraPreset(key);
                      setResetTick((n) => n + 1);
                      if (key === 'cutaway') setCutawayMode(true);
                    }}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 font-mono text-[11px] border transition-colors ${
                      cameraPreset === key
                        ? 'border-[#39C95A] bg-[#39C95A]/20 text-[#39C95A] font-semibold'
                        : 'border-white/15 bg-[#252827] text-[#E5E5E5] hover:bg-[#2f3331]'
                    }`}
                  >
                    <Camera className="h-3 w-3" />
                    {CAMERA_PRESETS[key].label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setCutawayMode((c) => !c)}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 font-mono text-[11px] border ${
                cutawayMode
                  ? 'border-[#39C95A] bg-[#39C95A]/20 text-[#39C95A] font-semibold'
                  : 'border-white/15 bg-[#252827] text-[#F5F5F5] hover:border-[#39C95A]/60'
              }`}
            >
              <Eye className="h-3 w-3" />
              {cutawayMode ? 'X-Ray ON' : 'X-Ray'}
            </button>

            <button
              type="button"
              onClick={() => setLowPerf((p) => !p)}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 font-mono text-[11px] border ${
                lowPerf
                  ? 'border-[#39C95A]/60 bg-[#39C95A]/15 text-[#39C95A]'
                  : 'border-white/15 bg-[#252827] text-[#E5E5E5] hover:bg-[#2f3331]'
              }`}
            >
              <Gauge className="h-3 w-3" />
              {lowPerf ? 'Low-Perf' : 'HD'}
            </button>

            <button
              type="button"
              onClick={() => setUse2DMode((m) => !m)}
              disabled={!webglAvailable}
              className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#252827] px-2.5 py-1.5 font-mono text-[11px] text-[#F5F5F5] hover:border-[#39C95A]/60 disabled:opacity-50"
            >
              <Layers className="h-3 w-3 text-[#39C95A]" />
              {use2DMode ? '3D View' : '2D'}
            </button>
          </div>
        </div>
      )}

      {/* Viewport */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-[#171717] shadow-2xl ${heightClass}`}
      >
        {use2DMode ? (
          <SceneFallback2D
            weather={weather}
            timeOfDay={timeOfDay}
            isCharging={isCharging}
            isMoving={isMoving}
            isRegenerating={isRegenerating}
            progressRatio={busProgressRatio}
            gradientPct={gradientPct}
            statusNote={
              webglAvailable
                ? 'Manual 2D Fallback Selected'
                : 'Automatic 2D Fallback (WebGL Unavailable)'
            }
          />
        ) : (
          <ErrorBoundary
            fallback={
              <SceneFallback2D
                weather={weather}
                timeOfDay={timeOfDay}
                isCharging={isCharging}
                isMoving={isMoving}
                isRegenerating={isRegenerating}
                progressRatio={busProgressRatio}
                gradientPct={gradientPct}
                statusNote="Automatic 2D Fallback Triggered"
              />
            }
          >
            <Canvas
              shadows={!lowPerf}
              dpr={lowPerf ? [1, 1] : [1, 1.75]}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.0
              }}
              camera={{ position: CAMERA_PRESETS.hero.pos, fov: 40 }}
            >
              <Suspense fallback={null}>
                <WeatherEffects weather={weather} timeOfDay={timeOfDay} lowPerf={lowPerf} />
                <Terrain weather={weather} lowPerf={lowPerf} />
                <BusStop
                  position={[getRoadCenterX(0) + 1.45, getRoadElevationY(0), 0]}
                  isChargerEnabled={true}
                  isChargingActive={isCharging}
                  isAligned={isCharging}
                />
                <ElectricBus
                  position={[busX, busY, busZAligned]}
                  rotation={[0, busYaw, 0]}
                  pitchRad={busSlopePitch}
                  isMoving={isMoving}
                  isCharging={isCharging}
                  isRegenerating={isRegenerating}
                  doorsOpenRatio={isCharging ? 0.88 : 0}
                  indicatorSide={isCharging ? 'right' : null}
                  wipersActive={weather === 'light_rain' || weather === 'heavy_monsoon'}
                  headlightsOn={timeOfDay !== 'day' || weather !== 'sunny'}
                  showCutawayInterior={cutawayMode}
                />
                <WirelessCharging
                  active={isCharging}
                  position={[getRoadCenterX(0) + 1.45, getRoadElevationY(0) + 0.08, 0.25]}
                />
                <CameraRig
                  preset={cameraPreset}
                  resetTick={resetTick}
                  subtleDrift={minimalHeroMode}
                />
              </Suspense>
            </Canvas>

            {/* Restrained, clean bottom overlay on Hero (ONLY weather quick-switch + link to full Explorer) */}
            {minimalHeroMode ? (
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#171717]/80 backdrop-blur-md p-1">
                  <button
                    type="button"
                    onClick={() => setWeather('sunny')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-semibold transition-colors ${
                      weather === 'sunny'
                        ? 'bg-[#39C95A] text-[#171717]'
                        : 'text-[#E5E5E5] hover:text-white'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    Daylight
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeather('heavy_monsoon')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-semibold transition-colors ${
                      weather === 'heavy_monsoon'
                        ? 'bg-[#39C95A] text-[#171717]'
                        : 'text-[#E5E5E5] hover:text-white'
                    }`}
                  >
                    <CloudLightning className="h-3.5 w-3.5" />
                    Monsoon
                  </button>
                </div>

                <Link
                  to="/live-journey"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#171717]/80 backdrop-blur-md px-3.5 py-1.5 font-display text-xs font-semibold text-[#F5F5F5] hover:border-[#39C95A] hover:text-[#39C95A] transition-colors"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#39C95A]" />
                  <span>Full 3D Explorer</span>
                </Link>
              </div>
            ) : (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[#171717]/85 border border-white/15 px-2.5 py-1 font-mono text-[11px] text-[#E5E5E5]">
                  DRAG TO ORBIT · SCROLL TO ZOOM · CONCEPTUAL VISUALIZATION
                </span>
                {isCharging && (
                  <span className="rounded bg-[#39C95A]/20 border border-[#39C95A]/50 px-2.5 py-1 font-mono text-[11px] text-[#39C95A]">
                    WIRELESS TRANSFER ACTIVE (CONCEPTUAL ANIMATION)
                  </span>
                )}
              </div>
            )}
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
};
