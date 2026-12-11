import React from 'react';
import { WeatherMode, TimeOfDay } from '../data/assumptions';

interface SceneFallback2DProps {
  weather: WeatherMode;
  timeOfDay: TimeOfDay;
  isCharging: boolean;
  isMoving: boolean;
  isRegenerating?: boolean;
  progressRatio?: number;
  gradientPct?: number;
  statusNote?: string;
  fullBleedOffset?: boolean;
}

export const SceneFallback2D: React.FC<SceneFallback2DProps> = ({
  weather,
  timeOfDay,
  isCharging,
  isMoving,
  isRegenerating = false,
  progressRatio = 0.35,
  gradientPct = 4.2,
  statusNote = '2D Engineering Schematic Mode Active',
  fullBleedOffset = false
}) => {
  const isRain = weather === 'light_rain' || weather === 'heavy_monsoon';
  const busX = 80 + Math.min(1, Math.max(0, progressRatio)) * 540;

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded border border-white/15 bg-[#171717] px-5 flex flex-col justify-between ${
        fullBleedOffset ? 'pt-24 pb-28 sm:pb-24' : 'py-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#39C95A]">2D SCHEMATIC FALLBACK · KERALA CORRIDOR</span>
        <span className="text-[#E5E5E5]">
          {weather.toUpperCase().replace('_', ' ')} · {timeOfDay.toUpperCase()} · GRADE{' '}
          {gradientPct.toFixed(1)}%
        </span>
      </div>

      <svg
        viewBox="0 0 720 260"
        className="w-full h-56 sm:h-64 my-2"
        role="img"
        aria-label="2D Kerala corridor schematic showing solar bus stop, wireless charging pad, and electric bus"
      >
        <rect
          x="0"
          y="0"
          width="720"
          height="260"
          fill={timeOfDay === 'night' ? '#101214' : '#24352c'}
          rx="6"
        />

        {isRain &&
          Array.from({ length: 18 }).map((_, i) => (
            <line
              key={i}
              x1={35 + i * 38}
              y1={12 + (i % 3) * 18}
              x2={25 + i * 38}
              y2={42 + (i % 3) * 18}
              stroke="#d0e0dc"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
          ))}

        <path d="M 0 215 Q 180 185 350 135 T 720 175 L 720 260 L 0 260 Z" fill="#1e3d25" />
        <path d="M 0 220 Q 180 190 350 140 T 720 180" fill="none" stroke="#3c4240" strokeWidth="12" />

        <g transform="translate(285, 84)">
          <rect x="0" y="0" width="90" height="8" fill="#39C95A" opacity="0.9" />
          <line x1="12" y1="8" x2="12" y2="54" stroke="#d0d6d2" strokeWidth="3" />
          <line x1="78" y1="8" x2="78" y2="54" stroke="#d0d6d2" strokeWidth="3" />
          <rect x="88" y="24" width="18" height="30" fill="#d0d6d2" stroke="#39C95A" strokeWidth="1.5" />
          <rect x="22" y="54" width="46" height="6" fill={isCharging ? '#39C95A' : '#666'} />
          {isCharging && (
            <path
              d="M 35 53 L 35 38 M 45 53 L 45 36 M 55 53 L 55 38"
              stroke="#39C95A"
              strokeWidth="2"
              className="animate-dash-flow"
            />
          )}
        </g>

        <g transform={`translate(${busX - 45}, 115)`}>
          <rect x="0" y="0" width="90" height="34" rx="5" fill="#e8ece9" stroke="#323735" strokeWidth="1.5" />
          <rect x="6" y="6" width="70" height="12" rx="2" fill="#243840" />
          <rect x="0" y="22" width="90" height="4" fill="#39C95A" />
          <rect x="28" y="34" width="34" height="4" fill={isCharging ? '#39C95A' : '#888'} />
          <circle cx="20" cy="38" r="7" fill="#1d1f1e" stroke="#c8ceca" strokeWidth="2.5" />
          <circle cx="70" cy="38" r="7" fill="#1d1f1e" stroke="#c8ceca" strokeWidth="2.5" />
        </g>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#E5E5E5]">
        <span>{statusNote}</span>
        <span className={isCharging || isRegenerating ? 'text-[#39C95A]' : 'text-[#F5F5F5]'}>
          {isCharging
            ? 'ACTIVE WIRELESS TRANSFER'
            : isRegenerating
            ? 'REGENERATIVE RECOVERY'
            : isMoving
            ? 'PROPULSION IN PROGRESS'
            : 'STANDBY'}
        </span>
      </div>
    </div>
  );
};
