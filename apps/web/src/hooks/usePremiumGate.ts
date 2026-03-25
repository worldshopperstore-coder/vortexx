import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { PremiumTier, PREMIUM_LIMITS } from '@vortex/types';
import { useCallback, useMemo } from 'react';

type UltraLimits = (typeof PREMIUM_LIMITS)[PremiumTier.VORTEX_ULTRA];
type PremiumFeature = keyof UltraLimits;

export function usePremiumGate() {
  const premiumTier = useAuthStore((s) => (s.user?.premiumTier as PremiumTier) ?? PremiumTier.NONE);
  const openNitro = useUIStore((s) => s.openNitroModal);

  const limits = useMemo(
    () => (PREMIUM_LIMITS[premiumTier] ?? PREMIUM_LIMITS[PremiumTier.NONE]) as Record<string, boolean | number>,
    [premiumTier],
  );

  const hasFeature = useCallback(
    (feature: string): boolean => {
      const val = limits[feature];
      if (val === undefined) return false;
      return typeof val === 'boolean' ? val : (val as number) > 0;
    },
    [limits],
  );

  const requireFeature = useCallback(
    (feature: string): boolean => {
      if (hasFeature(feature)) return true;
      openNitro();
      return false;
    },
    [hasFeature, openNitro],
  );

  const isPremium = premiumTier !== PremiumTier.NONE;
  const isUltra = premiumTier === PremiumTier.VORTEX_ULTRA;
  const isPlus = premiumTier === PremiumTier.VORTEX_PLUS;

  return {
    premiumTier,
    limits,
    isPremium,
    isPlus,
    isUltra,
    hasFeature,
    requireFeature,
    openNitro,
  };
}
