import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getTerrainHeightAt } from '../../simulation/wefo/routeModel';

export type JourneyCameraMode =
  | 'cinematic'
  | 'side'
  | 'front'
  | 'rear'
  | 'overhead'
  | 'wide';

interface CameraControllerProps {
  busPositionRef: React.MutableRefObject<THREE.Vector3>;
  busQuaternionRef: React.MutableRefObject<THREE.Quaternion>;
  cameraMode: JourneyCameraMode;
}

const _offset = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _smoothLook = new THREE.Vector3();

export const CameraController: React.FC<CameraControllerProps> = ({
  busPositionRef,
  busQuaternionRef,
  cameraMode,
}) => {
  const { camera } = useThree();
  const initializedRef = useRef(false);

  useFrame(({ clock }, delta) => {
    const busPos = busPositionRef.current;
    const busQuat = busQuaternionRef.current;
    const t = clock.getElapsedTime();

    switch (cameraMode) {
      case 'cinematic': {
        const sway = Math.sin(t * 0.22) * 1.8;
        _offset.set(-7.2 + sway, 3.6, -11.5);
        break;
      }
      case 'side': {
        // Curb door-side view showing 3 full-height doors & CODE GAVA livery
        _offset.set(-12.2, 2.45, 0.8);
        break;
      }
      case 'front': {
        _offset.set(-2.6, 2.5, 14.5);
        break;
      }
      case 'rear': {
        _offset.set(2.2, 3.1, -13.5);
        break;
      }
      case 'overhead': {
        _offset.set(0, 42, -14);
        break;
      }
      case 'wide': {
        _offset.set(26, 14, -22);
        break;
      }
    }

    _offset.applyQuaternion(busQuat);
    _targetPos.copy(busPos).add(_offset);
    // Keep camera above local hillside elevation so steep road cuts never clip the frustum
    const groundY = getTerrainHeightAt(_targetPos.x, _targetPos.z);
    if (_targetPos.y < groundY + 1.55) {
      _targetPos.y = groundY + 1.55;
    }
    _lookAt.copy(busPos).add(new THREE.Vector3(0, 1.5, 0));

    if (!initializedRef.current) {
      camera.position.copy(_targetPos);
      _smoothLook.copy(_lookAt);
      camera.lookAt(_smoothLook);
      initializedRef.current = true;
      return;
    }

    const alpha = 1 - Math.exp(-4.8 * Math.min(delta, 0.08));
    camera.position.lerp(_targetPos, alpha);
    _smoothLook.lerp(_lookAt, alpha * 1.2);
    camera.lookAt(_smoothLook);
  });

  return null;
};
