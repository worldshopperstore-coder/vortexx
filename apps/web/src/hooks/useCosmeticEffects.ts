import { useCosmeticStore } from '@/stores/cosmetic.store';
import type { FrameStyle } from '@/features/premium/AvatarFrame';
import type { NameEffect } from '@/features/premium/PremiumName';
import type { TagStyle } from '@/features/premium/PremiumTag';

const frameMap: Record<string, FrameStyle> = {
  'frame-glow': 'glow',
  'frame-gold': 'gold-ring',
  'frame-aurora': 'aurora-ring',
  'frame-diamond': 'diamond-ring',
  'frame-fire': 'fire',
};

const nameEffectMap: Record<string, NameEffect> = {
  'name-gradient': 'gradient',
  'name-gold': 'gold',
  'name-shimmer': 'shimmer',
  'name-aurora': 'aurora',
};

const tagStyleMap: Record<string, TagStyle> = {
  'tag-gradient': 'gradient',
  'tag-gold': 'gold',
  'tag-holographic': 'holographic',
};

/**
 * Returns the active cosmetic overrides for premium components.
 * These override the default tier-based resolution when a user
 * has equipped a cosmetic item.
 */
export function useCosmeticEffects() {
  const active = useCosmeticStore((s) => s.activeCosmetics);

  const avatarFrame: FrameStyle | undefined = active.avatarFrame
    ? frameMap[active.avatarFrame] ?? undefined
    : undefined;

  const nameEffect: NameEffect | undefined = active.nameEffect
    ? nameEffectMap[active.nameEffect] ?? undefined
    : undefined;

  const tagStyle: TagStyle | undefined = active.tagStyle
    ? tagStyleMap[active.tagStyle] ?? undefined
    : undefined;

  return {
    avatarFrame,
    nameEffect,
    tagStyle,
    profileTheme: active.profileTheme,
    banner: active.banner,
    activeBadges: active.activeBadges,
  };
}
