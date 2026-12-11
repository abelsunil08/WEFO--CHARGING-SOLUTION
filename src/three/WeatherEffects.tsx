import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { WeatherMode, TimeOfDay } from '../data/assumptions';

interface WeatherEffectsProps {
  weather: WeatherMode;
  timeOfDay: TimeOfDay;
  lowPerf?: boolean;
  showSkyBackground?: boolean;
}

/**
 * Natural photographic HDRI sky & physical lighting (no oversaturated green tint).
 */
export const WeatherEffects: React.FC<WeatherEffectsProps> = ({
  weather,
  timeOfDay,
  lowPerf = false,
  showSkyBackground = true
}) => {
  const rainCount =
    weather === 'heavy_monsoon'
      ? lowPerf
        ? 220
        : 520
      : weather === 'light_rain'
      ? lowPerf
        ? 100
        : 220
      : 0;
  const rainRef = useRef<THREE.Points>(null);

  const rainGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(Math.max(1, rainCount) * 3);
    for (let i = 0; i < rainCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 48;
      positions[i * 3 + 1] = Math.random() * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [rainCount]);

  useFrame((_, delta) => {
    if (!rainRef.current || rainCount === 0) return;
    const attr = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const speed = weather === 'heavy_monsoon' ? 24 : 15;
    for (let i = 0; i < rainCount; i++) {
      let y = attr.getY(i) - delta * speed;
      let x = attr.getX(i) - delta * (weather === 'heavy_monsoon' ? 2.4 : 0.9);
      if (y < 0) {
        y = 20;
        x = (Math.random() - 0.5) * 48;
      }
      attr.setY(i, y);
      attr.setX(i, x);
    }
    attr.needsUpdate = true;
  });

  const isSunny = weather === 'sunny' && timeOfDay === 'day';
  const hdriFile = isSunny
    ? '/hdri/mountain_puresky_1k.hdr'
    : '/hdri/overcast_cloudy_1k.hdr';

  const fogColor =
    timeOfDay === 'night'
      ? '#181e24'
      : timeOfDay === 'sunset'
      ? '#6b5346'
      : weather === 'heavy_monsoon'
      ? '#5b666b'
      : weather === 'light_rain'
      ? '#748085'
      : weather === 'cloudy'
      ? '#8b969c'
      : '#a9bed1';

  const fogNear = weather === 'heavy_monsoon' ? 28 : weather === 'light_rain' ? 38 : 58;
  const fogFar = weather === 'heavy_monsoon' ? 95 : weather === 'light_rain' ? 120 : 165;

  const envIntensity =
    timeOfDay === 'night'
      ? 0.35
      : timeOfDay === 'sunset'
      ? 0.72
      : weather === 'heavy_monsoon'
      ? 0.78
      : weather === 'cloudy' || weather === 'light_rain'
      ? 0.88
      : 1.05;

  const sunIntensity =
    timeOfDay === 'night'
      ? 0.75
      : timeOfDay === 'sunset'
      ? 1.9
      : weather === 'heavy_monsoon'
      ? 1.15
      : weather === 'sunny'
      ? 2.45
      : 1.55;

  const sunColor =
    timeOfDay === 'sunset' ? '#ffba82' : timeOfDay === 'night' ? '#b8cbe0' : '#fff9ee';

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />

      <Environment
        files={hdriFile}
        background={showSkyBackground && timeOfDay === 'day'}
        backgroundBlurriness={isSunny ? 0.02 : 0.08}
        environmentIntensity={envIntensity}
      />

      <hemisphereLight
        args={[
          timeOfDay === 'night' ? '#51637a' : '#dfeaf2',
          '#3a3f34',
          timeOfDay === 'night' ? 0.55 : 0.75
        ]}
      />

      {/* Primary Natural Key Sunlight */}
      <directionalLight
        position={[18, 26, 16]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow={!lowPerf}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />

      {/* Soft Front/Side Bounce Fill */}
      <directionalLight
        position={[-14, 10, 14]}
        intensity={timeOfDay === 'night' ? 0.45 : 0.7}
        color="#e4edf2"
      />

      {rainCount > 0 && (
        <points ref={rainRef} geometry={rainGeo}>
          <pointsMaterial
            color="#d8e3e8"
            size={weather === 'heavy_monsoon' ? 0.095 : 0.075}
            transparent
            opacity={0.55}
          />
        </points>
      )}
    </>
  );
};
