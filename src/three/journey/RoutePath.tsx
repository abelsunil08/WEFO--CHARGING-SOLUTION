import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCachedRouteSamples } from '../../simulation/wefo/routeModel';

interface RoutePathProps {
  visible?: boolean;
}

export const RoutePath: React.FC<RoutePathProps> = ({ visible = true }) => {
  const lineObject = useMemo(() => {
    const pts = getCachedRouteSamples(160).map(
      (p) => new THREE.Vector3(p.x, p.y + 0.08, p.z)
    );
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: '#39C95A',
      transparent: true,
      opacity: 0.48,
    });
    return new THREE.Line(geo, mat);
  }, []);

  if (!visible) return null;

  return <primitive object={lineObject} />;
};
