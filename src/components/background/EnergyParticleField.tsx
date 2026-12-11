import React, { useEffect, useRef } from 'react';
import { BackgroundVariant, useBackgroundPerfState } from './backgroundTypes';

interface EnergyParticleFieldProps {
  variant: BackgroundVariant;
  className?: string;
}

interface EnergyNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.4 = far, 0.7 = mid, 1.0 = near
  radius: number;
  baseAlpha: number;
  trailLen: number;
  phase: number;
  phaseSpeed: number;
  isCrimson: boolean;
}

const PARTICLE_PRESETS: Record<
  BackgroundVariant,
  { count: number; linkDist: number; speed: number; crimsonRatio: number; horizontalBias: boolean }
> = {
  home: { count: 46, linkDist: 130, speed: 0.42, crimsonRatio: 0.2, horizontalBias: false },
  tech: { count: 52, linkDist: 145, speed: 0.5, crimsonRatio: 0.16, horizontalBias: true },
  'live-journey': { count: 0, linkDist: 0, speed: 0, crimsonRatio: 0, horizontalBias: false },
  planner: { count: 40, linkDist: 135, speed: 0.46, crimsonRatio: 0.22, horizontalBias: true },
  game: { count: 56, linkDist: 120, speed: 0.68, crimsonRatio: 0.24, horizontalBias: true },
  impact: { count: 48, linkDist: 140, speed: 0.38, crimsonRatio: 0.28, horizontalBias: false },
  academic: { count: 16, linkDist: 90, speed: 0.22, crimsonRatio: 0.12, horizontalBias: false },
  contact: { count: 42, linkDist: 130, speed: 0.36, crimsonRatio: 0.24, horizontalBias: false },
};

/**
 * Multi-depth 2D Canvas energy particle & transmission connection network strictly
 * using Aurora Green (#39C95A) and Crimson Red (#A31C1B) over Charcoal (#171717).
 * Pauses RAF on tab hide, scales density for mobile/low-perf, and honors reduced motion.
 */
export const EnergyParticleField: React.FC<EnergyParticleFieldProps> = ({
  variant,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, isPageVisible, isMobile, isLowPerf } = useBackgroundPerfState();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const preset = PARTICLE_PRESETS[variant];
    if (preset.count <= 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = isLowPerf ? 0.5 : isMobile ? 0.62 : 1;
    const totalCount = Math.max(8, Math.round(preset.count * scale));

    let width = 0;
    let height = 0;
    let nodes: EnergyNode[] = [];

    const seedNodes = () => {
      const depths = [0.42, 0.72, 1.0];
      nodes = Array.from({ length: totalCount }, (_, i) => {
        const depth = depths[i % 3];
        const isCrimson = (i % 10) / 10 < preset.crimsonRatio;
        const speedMult = preset.speed * depth;
        const moveHorizontal = preset.horizontalBias || i % 3 === 0;

        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: moveHorizontal
            ? (0.45 + Math.random() * 0.65) * speedMult
            : ((Math.random() - 0.35) * 0.55) * speedMult,
          vy: moveHorizontal
            ? (Math.random() - 0.5) * 0.22 * speedMult
            : -(0.28 + Math.random() * 0.52) * speedMult,
          depth,
          radius: (1.1 + Math.random() * 1.9) * depth,
          baseAlpha: (0.28 + Math.random() * 0.42) * (0.65 + 0.35 * depth),
          trailLen: (16 + Math.random() * 30) * depth,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.012 + Math.random() * 0.016,
          isCrimson,
        };
      });
    };

    const handleResize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(240, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) seedNodes();
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });

    let rafId = 0;
    let lastTs = performance.now();

    const draw = (now: number, stepMotion: boolean) => {
      const dt = Math.min((now - lastTs) / 16.67, 2.5);
      lastTs = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        if (stepMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.phase += p.phaseSpeed * dt;

          if (p.x > width + 40) p.x = -40;
          if (p.x < -40) p.x = width + 40;
          if (p.y < -40) p.y = height + 40;
          if (p.y > height + 40) p.y = -40;
        }
      }

      // Subtle wireless proximity connections on mid/near nodes
      if (!isMobile && preset.linkDist > 0) {
        const maxDistSq = preset.linkDist * preset.linkDist;
        ctx.lineWidth = 0.75;
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          if (a.depth < 0.65) continue;
          let connections = 0;
          for (let j = i + 1; j < nodes.length && connections < 2; j++) {
            const b = nodes[j];
            if (b.depth < 0.65) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < maxDistSq) {
              const fade = (1 - dSq / maxDistSq) * 0.22;
              ctx.strokeStyle =
                a.isCrimson && b.isCrimson
                  ? `rgba(163, 28, 27, ${fade})`
                  : `rgba(57, 201, 90, ${fade})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
              connections++;
            }
          }
        }
      }

      // Glowing energy trails & depth particles
      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        const rgb = p.isCrimson ? '163, 28, 27' : '57, 201, 90';
        const fadeWave = 0.52 + 0.48 * Math.sin(p.phase);
        const alpha = p.baseAlpha * fadeWave;

        // Motion trail streak
        const velMag = Math.hypot(p.vx, p.vy) || 1;
        const tx = p.x - (p.vx / velMag) * p.trailLen;
        const ty = p.y - (p.vy / velMag) * p.trailLen;
        const trailGrad = ctx.createLinearGradient(tx, ty, p.x, p.y);
        trailGrad.addColorStop(0, `rgba(${rgb}, 0)`);
        trailGrad.addColorStop(1, `rgba(${rgb}, ${alpha * 0.72})`);
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = Math.max(0.8, p.radius * 0.7);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Soft outer luminous halo on foreground particles
        if (p.depth >= 0.7) {
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.24})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Core crisp energy point
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.95, alpha * 1.15)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reducedMotion || !isPageVisible) {
      draw(lastTs, false);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }

    const tick = (now: number) => {
      draw(now, true);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant, reducedMotion, isPageVisible, isMobile, isLowPerf]);

  if (PARTICLE_PRESETS[variant].count <= 0) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full select-none ${className}`}
    />
  );
};
