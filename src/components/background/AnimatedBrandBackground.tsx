import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BackgroundVariant, useBackgroundPerfState } from './backgroundTypes';
import { BackgroundGradient } from './BackgroundGradient';
import { AuroraWaves } from './AuroraWaves';
import { CrimsonLightEffects } from './CrimsonLightEffects';
import { GreenEnergyTrails } from './GreenEnergyTrails';
import { EnergyParticleField } from './EnergyParticleField';

export function resolveBackgroundVariant(pathname: string): BackgroundVariant {
  if (pathname === '/' || pathname === '') return 'home';
  if (pathname.startsWith('/how-it-works')) return 'tech';
  if (pathname.startsWith('/live-journey')) return 'live-journey';
  if (pathname.startsWith('/smart-planner')) return 'planner';
  if (pathname.startsWith('/game')) return 'game';
  if (pathname.startsWith('/impact')) return 'impact';
  if (pathname.startsWith('/research')) return 'academic';
  if (pathname.startsWith('/contact')) return 'contact';
  return 'home';
}

interface AnimatedBrandBackgroundProps {
  variantOverride?: BackgroundVariant;
}

/**
 * Full-site route-aware animated brand background combining Charcoal Black (#171717),
 * large Aurora Green (#39C95A) curtains/waves/trails, and dramatic Crimson Red (#A31C1B)
 * counter-illumination. Keeps the 3D Live Journey road uncluttered while framing all pages.
 */
export const AnimatedBrandBackground: React.FC<AnimatedBrandBackgroundProps> = ({
  variantOverride,
}) => {
  const { pathname } = useLocation();
  const variant = useMemo(
    () => variantOverride ?? resolveBackgroundVariant(pathname),
    [variantOverride, pathname]
  );

  const { reducedMotion, isPageVisible, isMobile } = useBackgroundPerfState();
  const [parallaxOffsetY, setParallaxOffsetY] = useState(0);

  useEffect(() => {
    if (
      reducedMotion ||
      !isPageVisible ||
      isMobile ||
      (variant !== 'home' && variant !== 'impact' && variant !== 'contact')
    ) {
      setParallaxOffsetY(0);
      return;
    }

    let scheduled = false;
    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        const y = Math.min(54, window.scrollY * 0.04);
        setParallaxOffsetY(-y);
        scheduled = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [variant, reducedMotion, isPageVisible, isMobile]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        !isPageVisible || reducedMotion ? 'bc-bg-paused' : ''
      }`}
    >
      <BackgroundGradient
        variant={variant}
        reducedMotion={reducedMotion}
        parallaxOffsetY={parallaxOffsetY}
      />
      <AuroraWaves
        variant={variant}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        parallaxOffsetY={parallaxOffsetY}
      />
      <CrimsonLightEffects
        variant={variant}
        reducedMotion={reducedMotion}
        parallaxOffsetY={parallaxOffsetY}
      />
      <GreenEnergyTrails variant={variant} />
      <EnergyParticleField variant={variant} />
    </div>
  );
};
