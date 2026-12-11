import React, { Component, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { detectWebGLCapabilities } from '../../utils/webglDetect';

interface WebGLCanvasShellProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  fov?: number;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const WebGLCanvasShell: React.FC<WebGLCanvasShellProps> = ({
  children,
  cameraPosition = [10, 4.5, 11],
  fov = 42,
  className = 'w-full h-full',
  fallbackTitle = 'CODE GAVA E-Transit 12M',
  fallbackSubtitle = 'Interactive 3D viewport requires WebGL hardware or software rendering.',
}) => {
  const [caps] = useState(() => detectWebGLCapabilities());
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  const fallbackUi = (
    <div
      className={`relative flex flex-col items-center justify-center bg-[#1b1d1e] border border-white/10 p-8 text-center ${className}`}
    >
      <svg
        viewBox="0 0 640 220"
        className="w-full max-w-xl mb-6 text-white/90"
        fill="none"
        aria-hidden="true"
      >
        <rect x="40" y="34" width="560" height="132" rx="18" fill="#F4F6F7" />
        <rect x="52" y="48" width="536" height="68" rx="10" fill="#171717" />
        <rect x="64" y="56" width="110" height="52" rx="4" fill="#232B30" />
        <rect x="184" y="56" width="110" height="52" rx="4" fill="#232B30" />
        <rect x="304" y="56" width="110" height="52" rx="4" fill="#232B30" />
        <rect x="424" y="56" width="150" height="52" rx="4" fill="#232B30" />
        <text x="190" y="146" fill="#171717" fontSize="22" fontWeight="800" fontFamily="Manrope, sans-serif">
          CODE
        </text>
        <text x="262" y="146" fill="#39C95A" fontSize="22" fontWeight="800" fontFamily="Manrope, sans-serif">
          GAVA
        </text>
        <circle cx="155" cy="170" r="28" fill="#171717" stroke="#A0A0A0" strokeWidth="5" />
        <circle cx="465" cy="170" r="28" fill="#171717" stroke="#A0A0A0" strokeWidth="5" />
      </svg>
      <h3 className="text-lg font-bold text-white mb-2">{fallbackTitle}</h3>
      <p className="text-sm text-[#A0A0A0] max-w-md">{fallbackSubtitle}</p>
    </div>
  );

  if (!caps.available || contextLost) {
    return fallbackUi;
  }

  return (
    <CanvasErrorBoundary fallback={fallbackUi}>
      <div className={`relative ${className}`}>
        <Canvas
          shadows={!caps.isSoftwareGl}
          dpr={caps.recommendedDpr}
          camera={{ position: cameraPosition, fov, near: 0.25, far: 900 }}
          gl={{
            antialias: !caps.isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          onCreated={({ gl }) => {
            cleanupRef.current?.();
            const dom = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener('webglcontextlost', onLost);
            dom.addEventListener('webglcontextrestored', onRestored);
            cleanupRef.current = () => {
              dom.removeEventListener('webglcontextlost', onLost);
              dom.removeEventListener('webglcontextrestored', onRestored);
            };
          }}
        >
          {children}
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
};
