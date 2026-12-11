import React from 'react';
import { BackgroundVariant } from './backgroundTypes';

interface CrimsonLightEffectsProps {
  variant: BackgroundVariant;
  reducedMotion?: boolean;
  parallaxOffsetY?: number;
}

const CRIMSON_WEIGHT: Record<BackgroundVariant, number> = {
  home: 0.92,
  tech: 0.62,
  'live-journey': 0.18,
  planner: 0.7,
  game: 1.0,
  impact: 1.05,
  academic: 0.25,
  contact: 0.85,
};

/**
 * Dramatic Crimson Red (#A31C1B) secondary atmospheric illumination and slow-fading
 * contrasting color formations representing peak uphill demand and energy contrast.
 */
export const CrimsonLightEffects: React.FC<CrimsonLightEffectsProps> = ({
  variant,
  reducedMotion = false,
  parallaxOffsetY = 0,
}) => {
  const weight = CRIMSON_WEIGHT[variant];
  const isEdgeOnly = variant === 'live-journey';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={
        !reducedMotion && parallaxOffsetY !== 0
          ? { transform: `translate3d(0, ${Math.round(parallaxOffsetY * 0.4)}px, 0)` }
          : undefined
      }
    >
      {/* Dramatic Lower-Right Crimson Atmospheric Glow */}
      <div
        className="bc-crimson-pulse absolute -bottom-[14%] -right-[8%] h-[64vh] w-[58vw] min-w-[380px] rounded-full blur-[120px]"
        style={{
          opacity: weight,
          background:
            'radial-gradient(circle at 50% 50%, rgba(163, 28, 27, 0.34) 0%, rgba(163, 28, 27, 0.13) 44%, rgba(23, 23, 23, 0) 74%)',
        }}
      />

      {/* Counter-Flank Crimson Upper-Left Accent Pulse */}
      {!isEdgeOnly && (
        <div
          className="bc-crimson-pulse absolute top-[6%] -left-[12%] h-[48vh] w-[46vw] min-w-[320px] rounded-full blur-[130px]"
          style={{
            animationDelay: '-8.5s',
            opacity: weight * 0.78,
            background:
              'radial-gradient(circle at 50% 50%, rgba(163, 28, 27, 0.24) 0%, rgba(163, 28, 27, 0.08) 46%, rgba(23, 23, 23, 0) 75%)',
          }}
        />
      )}

      {/* Subtle Diagonal Crimson Contrast Ray (Home, Impact, Game, Contact) */}
      {(variant === 'home' || variant === 'impact' || variant === 'game' || variant === 'contact') && (
        <div
          className="bc-ray-sweep absolute -top-24 left-[58%] h-[135%] w-[240px]"
          style={{
            animationDelay: '-6s',
            opacity: weight * 0.55,
            background:
              'linear-gradient(180deg, rgba(163, 28, 27, 0.18) 0%, rgba(163, 28, 27, 0.05) 48%, rgba(23, 23, 23, 0) 82%)',
            filter: 'blur(42px)',
          }}
        />
      )}
    </div>
  );
};
