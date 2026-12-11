import React from 'react';
import { motion } from 'framer-motion';

export type SectionBackgroundMode =
  | 'hero'
  | 'challenge'
  | 'solution'
  | 'cutaway'
  | 'planner-story'
  | 'circular'
  | 'telemetry'
  | 'neutral';

interface AnimatedSectionBackgroundProps {
  id?: string;
  mode?: SectionBackgroundMode;
  className?: string;
  children: React.ReactNode;
}

const SECTION_AURORA_WASH: Record<SectionBackgroundMode, string> = {
  hero:
    'radial-gradient(ellipse 75% 65% at 72% 45%, rgba(57,201,90,0.18) 0%, rgba(163,28,27,0.06) 48%, rgba(23,23,23,0) 76%)',
  challenge:
    'radial-gradient(ellipse 68% 58% at 78% 35%, rgba(163,28,27,0.19) 0%, rgba(57,201,90,0.05) 52%, rgba(23,23,23,0) 76%)',
  solution:
    'radial-gradient(ellipse 72% 62% at 24% 44%, rgba(57,201,90,0.18) 0%, rgba(23,23,23,0) 74%)',
  cutaway:
    'radial-gradient(ellipse 78% 54% at 50% 50%, rgba(57,201,90,0.14) 0%, rgba(163,28,27,0.05) 54%, rgba(23,23,23,0) 78%)',
  'planner-story':
    'radial-gradient(ellipse 70% 56% at 75% 50%, rgba(57,201,90,0.17) 0%, rgba(163,28,27,0.06) 52%, rgba(23,23,23,0) 76%)',
  circular:
    'radial-gradient(ellipse 74% 58% at 25% 48%, rgba(57,201,90,0.17) 0%, rgba(23,23,23,0) 76%)',
  telemetry:
    'radial-gradient(ellipse 80% 58% at 50% 0%, rgba(57,201,90,0.16) 0%, rgba(163,28,27,0.06) 45%, rgba(23,23,23,0) 74%)',
  neutral:
    'radial-gradient(ellipse 68% 52% at 50% 50%, rgba(57,201,90,0.1) 0%, rgba(23,23,23,0) 76%)',
};

/**
 * Per-section animated background framing with flowing Aurora Green (#39C95A) & Crimson
 * (#A31C1B) washes, entrance beam highlight, and clean z-10 foreground content layer.
 */
export const AnimatedSectionBackground: React.FC<AnimatedSectionBackgroundProps> = ({
  id,
  mode = 'neutral',
  className = '',
  children,
}) => {
  return (
    <section id={id} className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{ background: SECTION_AURORA_WASH[mode] }}
      />

      {mode === 'hero' && (
        <div
          aria-hidden="true"
          className="bc-aurora-flow-a pointer-events-none absolute -top-24 -left-24 z-0 h-[440px] w-[440px] rounded-full blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(57,201,90,0.22) 0%, rgba(163,28,27,0.08) 55%, rgba(23,23,23,0) 78%)',
          }}
        />
      )}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 z-0 h-px opacity-75"
        initial={{ scaleX: 0.25, opacity: 0.2 }}
        whileInView={{ scaleX: 1, opacity: 0.8 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        style={{
          background:
            mode === 'challenge'
              ? 'linear-gradient(90deg, transparent 0%, rgba(163,28,27,0.75) 45%, rgba(57,201,90,0.45) 75%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, rgba(57,201,90,0.68) 45%, rgba(163,28,27,0.35) 80%, transparent 100%)',
        }}
      />

      <div className="relative z-10">{children}</div>
    </section>
  );
};
