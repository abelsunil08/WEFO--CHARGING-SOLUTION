import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface PlacedPropProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

export const ScannedFern: React.FC<PlacedPropProps> = ({
  position,
  rotationY = 0,
  scale = 1
}) => {
  const { scene } = useGLTF('/models/fern_02/model.gltf');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <primitive object={cloned} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
};

export const ScannedShrub: React.FC<PlacedPropProps> = ({
  position,
  rotationY = 0,
  scale = 1
}) => {
  const { scene } = useGLTF('/models/shrub_02/model.gltf');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <primitive object={cloned} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
};

export const ScannedBananaPlant: React.FC<PlacedPropProps> = ({
  position,
  rotationY = 0,
  scale = 1
}) => {
  const { scene } = useGLTF('/models/bananas/model.gltf');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <primitive object={cloned} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
};

export const ScannedMossRocks: React.FC<PlacedPropProps> = ({
  position,
  rotationY = 0,
  scale = 1
}) => {
  const { scene } = useGLTF('/models/rock_moss_set_01/model.gltf');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <primitive object={cloned} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
};

export const ScannedStreetLamp: React.FC<PlacedPropProps> = ({
  position,
  rotationY = 0,
  scale = 1
}) => {
  const { scene } = useGLTF('/models/street_lamp_01/model.gltf');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <primitive object={cloned} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
};

useGLTF.preload('/models/fern_02/model.gltf');
useGLTF.preload('/models/shrub_02/model.gltf');
useGLTF.preload('/models/street_lamp_01/model.gltf');
