import React from 'react';
import { BackgroundVariant } from './backgroundTypes';

interface AuroraWavesProps {
  variant: BackgroundVariant;
  reducedMotion?: boolean;
  isMobile?: boolean;
  parallaxOffsetY?: number;
}

const GREEN_WAVE_INTENSITY: Record<BackgroundVariant, number> = {
  home: 1.0,
  tech: 0.85,
  'live-journey': 0.28, // Peripheral atmosphere only; keeps center 3D road clear
  planner: 0.82,
  game: 1.05,
  impact: 1.0,
  academic: 0.42,
  contact: 0.9,
};

/**
 * Large-scale moving Aurora Green (#39C95A) aurora curtains paired with seamless
 * multi-harmonic undulating energy wave ribbons across Charcoal Black (#171717).
 */
export const AuroraWaves: React.FC<AuroraWavesProps> = ({
  variant,
  reducedMotion = false,
  isMobile = false,
  parallaxOffsetY = 0,
}) => {
  const intensity = GREEN_WAVE_INTENSITY[variant];
  const isEdgeOnly = variant === 'live-journey';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={
        !reducedMotion && parallaxOffsetY !== 0
          ? { transform: `translate3d(0, ${Math.round(parallaxOffsetY * 0.65)}px, 0)` }
          : undefined
      }
    >
      {/* Massive Upper-Right Aurora Green Curtain */}
      <div
        className="bc-aurora-flow-a absolute -top-[18%] -right-[12%] h-[78vh] w-[72vw] min-w-[520px] rounded-full blur-[110px]"
        style={{
          opacity: intensity,
          background:
            'radial-gradient(ellipse 65% 58% at 45% 45%, rgba(57, 201, 90, 0.32) 0%, rgba(57, 201, 90, 0.12) 42%, rgba(23, 23, 23, 0) 74%)',
        }}
      />

      {/* Massive Mid-Left Flowing Aurora Green Veil */}
      <div
        className="bc-aurora-flow-b absolute top-[18%] -left-[18%] h-[72vh] w-[68vw] min-w-[480px] rounded-full blur-[125px]"
        style={{
          opacity: isEdgeOnly ? 0.24 : intensity * 0.9,
          background:
            'radial-gradient(ellipse 62% 60% at 50% 50%, rgba(57, 201, 90, 0.26) 0%, rgba(57, 201, 90, 0.08) 46%, rgba(23, 23, 23, 0) 76%)',
        }}
      />

      {/* Broad Horizon Emerald Energy Swell */}
      {!isEdgeOnly && (
        <div
          className="bc-aurora-flow-a absolute -bottom-[24%] left-[12%] h-[58vh] w-[78vw] rounded-full blur-[130px]"
          style={{
            animationDelay: '-8s',
            opacity: intensity * 0.85,
            background:
              'radial-gradient(ellipse 70% 55% at 50% 50%, rgba(57, 201, 90, 0.24) 0%, rgba(23, 23, 23, 0) 74%)',
          }}
        />
      )}

      {/* Dual Seamless Undulating Energy Wave Ribbons (Green Dominant + Subtle Crimson Harmonic) */}
      {!isEdgeOnly && (
        <div
          className="absolute inset-x-0 bottom-0 h-[56vh] overflow-hidden"
          style={{ opacity: Math.min(1, 0.65 * intensity) }}
        >
          <svg
            viewBox="0 0 2880 520"
            preserveAspectRatio="none"
            className={`bc-wave-scroll h-full ${isMobile ? 'w-[240%]' : 'w-[200%]'}`}
          >
            <defs>
              <linearGradient id={`bcGreenWaveFill-${variant}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#39C95A" stopOpacity="0.28" />
                <stop offset="48%" stopColor="#39C95A" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#171717" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`bcGreenWaveStroke-${variant}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#39C95A" stopOpacity="0.25" />
                <stop offset="25%" stopColor="#39C95A" stopOpacity="0.88" />
                <stop offset="50%" stopColor="#39C95A" stopOpacity="0.3" />
                <stop offset="75%" stopColor="#39C95A" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#39C95A" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            {/* Seamless Periodic Wave 1 (Period = 1440 for infinite scroll loop) */}
            <path
              d="M0,250 C360,120 720,380 1080,250 C1260,185 1350,210 1440,250 C1800,120 2160,380 2520,250 C2700,185 2790,210 2880,250 L2880,520 L0,520 Z"
              fill={`url(#bcGreenWaveFill-${variant})`}
            />
            <path
              d="M0,250 C360,120 720,380 1080,250 C1260,185 1350,210 1440,250 C1800,120 2160,380 2520,250 C2700,185 2790,210 2880,250"
              fill="none"
              stroke={`url(#bcGreenWaveStroke-${variant})`}
              strokeWidth="2.4"
            />
          </svg>

          {/* Counter-Phase Secondary Aurora Wave Harmonic */}
          <svg
            viewBox="0 0 2880 520"
            preserveAspectRatio="none"
            className={`bc-wave-scroll-slow absolute inset-0 h-full ${isMobile ? 'w-[240%]' : 'w-[200%]'}`}
          >
            <path
              d="M0,335 C360,420 720,215 1080,335 C1260,385 1350,360 1440,335 C1800,420 2160,215 2520,335 C2700,385 2790,360 2880,335"
              fill="none"
              stroke="#39C95A"
              strokeWidth="1.6"
              strokeOpacity="0.45"
            />
            <path
              d="M0,370 C360,285 720,445 1080,370 C1260,335 1350,350 1440,370 C1800,285 2160,445 2520,370 C2700,335 2790,350 2880,370"
              fill="none"
              stroke="#A31C1B"
              strokeWidth="1.5"
              strokeOpacity="0.42"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
