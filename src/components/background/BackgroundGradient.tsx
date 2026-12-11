import React from 'react';
import { BackgroundVariant } from './backgroundTypes';

interface BackgroundGradientProps {
  variant: BackgroundVariant;
  reducedMotion?: boolean;
  parallaxOffsetY?: number;
}

/**
 * Multi-layered Charcoal Black (#171717), Aurora Green (#39C95A), and Crimson Red (#A31C1B)
 * foundational gradient stage with subtle architectural grid on engineering routes.
 */
export const BackgroundGradient: React.FC<BackgroundGradientProps> = ({
  variant,
  reducedMotion = false,
  parallaxOffsetY = 0,
}) => {
  const showEngineeringGrid = variant === 'tech' || variant === 'planner';
  const parallaxStyle =
    !reducedMotion && parallaxOffsetY !== 0
      ? { transform: `translate3d(0, ${Math.round(parallaxOffsetY * 0.35)}px, 0)` }
      : undefined;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Pure 3-Color Multi-Zone Radial + Charcoal Depth Gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            variant === 'academic'
              ? 'radial-gradient(ellipse 85% 58% at 50% 0%, rgba(57,201,90,0.12) 0%, rgba(23,23,23,0.96) 56%, #171717 100%)'
              : variant === 'impact'
                ? 'radial-gradient(ellipse 85% 68% at 18% 22%, rgba(57,201,90,0.18) 0%, rgba(23,23,23,0) 58%), radial-gradient(ellipse 75% 62% at 84% 76%, rgba(163,28,27,0.16) 0%, rgba(23,23,23,0) 60%), #171717'
                : variant === 'live-journey'
                  ? 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(23,23,23,0) 60%, rgba(57,201,90,0.08) 92%, rgba(163,28,27,0.06) 100%)'
                  : 'radial-gradient(ellipse 85% 65% at 74% 18%, rgba(57,201,90,0.17) 0%, rgba(23,23,23,0) 58%), radial-gradient(ellipse 75% 60% at 16% 80%, rgba(163,28,27,0.13) 0%, rgba(23,23,23,0) 60%), #171717',
        }}
      />

      {/* Precision Engineering Micro-Grid (How It Works & Smart Planner) */}
      {showEngineeringGrid && (
        <div
          className="absolute inset-0 opacity-[0.075]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(57,201,90,0.48) 1px, transparent 1px), linear-gradient(to bottom, rgba(57,201,90,0.48) 1px, transparent 1px)',
            backgroundSize: variant === 'planner' ? '68px 68px' : '52px 52px',
            maskImage:
              'radial-gradient(ellipse 90% 80% at 50% 38%, rgba(0,0,0,1) 25%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 80% at 50% 38%, rgba(0,0,0,1) 25%, transparent 92%)',
          }}
        />
      )}

      {/* Horizon Atmospheric Depth Mist */}
      {variant !== 'live-journey' && (
        <div
          className="absolute -inset-x-10 bottom-0 h-[55%] opacity-75 transition-transform duration-300 ease-out"
          style={{
            ...parallaxStyle,
            background:
              'radial-gradient(ellipse 90% 60% at 50% 100%, rgba(57,201,90,0.12) 0%, rgba(23,23,23,0) 72%)',
          }}
        />
      )}
    </div>
  );
};
