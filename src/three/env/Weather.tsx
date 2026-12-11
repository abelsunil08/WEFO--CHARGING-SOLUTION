import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { WeatherCondition, WEATHER_ASSUMPTIONS } from '../../simulation/wefo/assumptions';
import { createAutomotiveEnvTexture } from '../bus/busTextures';

interface WeatherProps {
  weather: WeatherCondition;
  focusPointRef?: React.MutableRefObject<THREE.Vector3>;
}

export const Weather: React.FC<WeatherProps> = ({ weather, focusPointRef }) => {
  const { scene, gl } = useThree();
  const rainRef = useRef<THREE.LineSegments>(null);
  const cfg = WEATHER_ASSUMPTIONS[weather];

  // Natural outdoor sky-horizon-asphalt IBL for smooth photoreal automotive reflections
  React.useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const equirect = createAutomotiveEnvTexture(weather);
    const envTex = pmrem.fromEquirectangular(equirect).texture;
    scene.environment = envTex;
    return () => {
      equirect.dispose();
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, weather]);

  // Synchronize sky background and horizon fog with active weather
  React.useEffect(() => {
    const bgColor = new THREE.Color(cfg.skyColor);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity);
  }, [cfg, scene]);

  const rainGeo = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 65;
      const y = Math.random() * 26;
      const z = (Math.random() - 0.5) * 65;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x - 0.14;
      positions[i * 6 + 4] = y - 0.95;
      positions[i * 6 + 5] = z;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (weather !== 'monsoon' || !rainRef.current) return;
    if (focusPointRef?.current) {
      rainRef.current.position.set(
        focusPointRef.current.x,
        focusPointRef.current.y,
        focusPointRef.current.z
      );
    }
    const attr = rainGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const fall = Math.min(delta, 0.05) * 26;
    for (let i = 0; i < arr.length; i += 6) {
      arr[i + 1] -= fall;
      arr[i + 4] -= fall;
      if (arr[i + 4] < -2) {
        const resetY = 22 + Math.random() * 6;
        arr[i + 1] = resetY;
        arr[i + 4] = resetY - 0.95;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <group name="weather-rig">
      <hemisphereLight
        args={[cfg.skyColor, '#2b3b27', cfg.ambientIntensity]}
      />
      <directionalLight
        position={[75, 95, 45]}
        intensity={cfg.sunIntensity}
        color={weather === 'sunny' ? '#fff4dc' : '#dce6f0'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={10}
        shadow-camera-far={340}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      {/* Cool Rim Light for crisp vehicle silhouette separation */}
      <directionalLight position={[-65, 40, -70]} intensity={0.65} color="#a9cbe8" />

      {weather === 'monsoon' && (
        <lineSegments ref={rainRef} geometry={rainGeo}>
          <lineBasicMaterial color="#bfd0db" transparent opacity={0.48} />
        </lineSegments>
      )}
    </group>
  );
};
