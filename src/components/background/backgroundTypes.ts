import { useEffect, useState } from 'react';
import { detectWebGLCapabilities } from '../../utils/webglDetect';

export type BackgroundVariant =
  | 'home'
  | 'tech'
  | 'live-journey'
  | 'planner'
  | 'game'
  | 'impact'
  | 'academic'
  | 'contact';

export interface BackgroundPerfState {
  reducedMotion: boolean;
  isPageVisible: boolean;
  isMobile: boolean;
  isLowPerf: boolean;
}

/**
 * Shared accessibility, page visibility, and hardware-tier detection for all animated
 * BoardCharge backgrounds so rendering pauses cleanly when hidden or reduced-motion is set.
 */
export function useBackgroundPerfState(): BackgroundPerfState {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isPageVisible, setIsPageVisible] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return !document.hidden;
  });

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [isLowPerf] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const caps = detectWebGLCapabilities();
    const lowCores =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;
    return caps.isSoftwareGl || caps.isMobile || lowCores;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onMq);

    const onVis = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return { reducedMotion, isPageVisible, isMobile, isLowPerf };
}
