import React from 'react';
import { BackgroundVariant } from './backgroundTypes';

interface GreenEnergyTrailsProps {
  variant: BackgroundVariant;
}

/**
 * Glowing Aurora Green (#39C95A) sweeping light rays, flowing curved transmission paths,
 * horizontal energy filaments, and soft expanding inductive pulses.
 */
export const GreenEnergyTrails: React.FC<GreenEnergyTrailsProps> = ({ variant }) => {
  if (variant === 'live-journey') {
    return null;
  }

  const showArcs =
    variant === 'home' ||
    variant === 'tech' ||
    variant === 'planner' ||
    variant === 'game' ||
    variant === 'impact';

  const opacityScale =
    variant === 'academic' ? 0.35 : variant === 'game' ? 1.0 : variant === 'home' ? 0.92 : 0.85;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{ opacity: opacityScale }}
    >
      {/* Sweeping Aurora Green Atmospheric Light Rays */}
      <div
        className="bc-ray-sweep absolute -top-28 left-[14%] h-[145%] w-[300px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(57, 201, 90, 0.18) 0%, rgba(57, 201, 90, 0.05) 48%, rgba(23, 23, 23, 0) 82%)',
          filter: 'blur(38px)',
        }}
      />
      <div
        className="bc-ray-sweep absolute -top-28 right-[20%] h-[140%] w-[240px]"
        style={{
          animationDelay: '-9.5s',
          background:
            'linear-gradient(180deg, rgba(57, 201, 90, 0.14) 0%, rgba(57, 201, 90, 0.04) 50%, rgba(23, 23, 23, 0) 82%)',
          filter: 'blur(42px)',
        }}
      />

      {/* Horizontal High-Speed Energy Trails */}
      <div
        className="bc-trail-sweep absolute top-[20%] left-0 h-[1.5px] w-[46%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(57,201,90,0) 0%, rgba(57,201,90,0.75) 60%, rgba(57,201,90,0.95) 85%, rgba(57,201,90,0) 100%)',
          boxShadow: '0 0 14px rgba(57, 201, 90, 0.5)',
        }}
      />
      <div
        className="bc-trail-sweep absolute top-[54%] left-0 h-[1.5px] w-[40%]"
        style={{
          animationDelay: '-4.2s',
          animationDuration: variant === 'game' ? '7.5s' : '11.5s',
          background:
            'linear-gradient(90deg, rgba(163,28,27,0) 0%, rgba(163,28,27,0.55) 35%, rgba(57,201,90,0.85) 75%, rgba(57,201,90,0) 100%)',
          boxShadow: '0 0 12px rgba(57, 201, 90, 0.42)',
        }}
      />
      <div
        className="bc-trail-sweep absolute top-[79%] left-0 h-[1px] w-[38%]"
        style={{
          animationDelay: '-7.8s',
          animationDuration: '13s',
          background:
            'linear-gradient(90deg, rgba(57,201,90,0) 0%, rgba(57,201,90,0.65) 65%, rgba(57,201,90,0) 100%)',
        }}
      />

      {/* Expanding Resonant Inductive Pulse Rings */}
      {(variant === 'home' || variant === 'tech' || variant === 'game') && (
        <div className="absolute right-[24%] top-[46%] hidden md:block">
          <div
            className="bc-ring-expand absolute h-[420px] w-[420px] rounded-full border border-[#39C95A]/30"
          />
          <div
            className="bc-ring-expand absolute h-[420px] w-[420px] rounded-full border border-[#A31C1B]/25"
            style={{ animationDelay: '-4s' }}
          />
        </div>
      )}

      {/* Curved Transmission SVG Flow Ribbons */}
      {showArcs && (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M-80,680 C280,520 560,760 960,470 C1180,310 1320,340 1540,210"
            fill="none"
            stroke="#39C95A"
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
          <path
            d="M-80,680 C280,520 560,760 960,470 C1180,310 1320,340 1540,210"
            fill="none"
            stroke="#39C95A"
            strokeOpacity="0.58"
            strokeWidth="2"
            className="bc-svg-flow"
          />
          <path
            d="M-60,260 C340,390 640,160 1020,360 C1230,470 1360,440 1520,560"
            fill="none"
            stroke="#A31C1B"
            strokeOpacity="0.12"
            strokeWidth="1.2"
          />
          <path
            d="M-60,260 C340,390 640,160 1020,360 C1230,470 1360,440 1520,560"
            fill="none"
            stroke="#A31C1B"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            className="bc-svg-flow"
            style={{ animationDuration: '12.5s', animationDelay: '-4s' }}
          />
        </svg>
      )}
    </div>
  );
};
