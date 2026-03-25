'use client';

import { useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Check, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCosmeticStore } from '@/stores/cosmetic.store';
import { cosmeticService } from '@/services/cosmetic.service';
import type { CosmeticType, IUserEntitlement } from '@vortex/types';

const typeLabels: Record<CosmeticType, string> = {
  AVATAR_FRAME: 'Avatar Çerçeveleri',
  NAME_EFFECT: 'İsim Efektleri',
  TAG_STYLE: 'Tag Stilleri',
  PROFILE_THEME: 'Profil Temaları',
  BADGE: 'Rozetler',
  BANNER: 'Banner\'lar',
};

function getActiveSlotValue(
  activeCosmetics: ReturnType<typeof useCosmeticStore.getState>['activeCosmetics'],
  type: CosmeticType,
  key: string,
): boolean {
  switch (type) {
    case 'AVATAR_FRAME': return activeCosmetics.avatarFrame === key;
    case 'NAME_EFFECT': return activeCosmetics.nameEffect === key;
    case 'TAG_STYLE': return activeCosmetics.tagStyle === key;
    case 'PROFILE_THEME': return activeCosmetics.profileTheme === key;
    case 'BANNER': return activeCosmetics.banner === key;
    case 'BADGE': return activeCosmetics.activeBadges.includes(key);
    default: return false;
  }
}

interface InventoryPanelProps {
  onClose?: () => void;
}

export function InventoryPanel({ onClose }: InventoryPanelProps) {
  const entitlements = useCosmeticStore((s) => s.entitlements);
  const entitlementsLoading = useCosmeticStore((s) => s.entitlementsLoading);
  const setEntitlements = useCosmeticStore((s) => s.setEntitlements);
  const setEntitlementsLoading = useCosmeticStore((s) => s.setEntitlementsLoading);
  const activeCosmetics = useCosmeticStore((s) => s.activeCosmetics);
  const setActiveCosmetics = useCosmeticStore((s) => s.setActiveCosmetics);

  useEffect(() => {
    setEntitlementsLoading(true);
    Promise.all([
      cosmeticService.getMyEntitlements(),
      cosmeticService.getActiveCosmetics(),
    ])
      .then(([ent, active]) => {
        setEntitlements(ent);
        setActiveCosmetics(active);
      })
      .catch(() => {})
      .finally(() => setEntitlementsLoading(false));
  }, [setEntitlements, setEntitlementsLoading, setActiveCosmetics]);

  const grouped = useMemo(() => {
    const map = new Map<CosmeticType, IUserEntitlement[]>();
    for (const e of entitlements) {
      if (e.expiresAt && new Date(e.expiresAt) < new Date()) continue;
      const list = map.get(e.cosmetic.type) || [];
      list.push(e);
      map.set(e.cosmetic.type, list);
    }
    return map;
  }, [entitlements]);

  const isActive = (e: IUserEntitlement): boolean => {
    return getActiveSlotValue(activeCosmetics, e.cosmetic.type, e.cosmetic.key);
  };

  const handleToggle = async (e: IUserEntitlement) => {
    const type = e.cosmetic.type;
    if (type === 'BADGE') {
      const badges = activeCosmetics.activeBadges;
      const next = badges.includes(e.cosmetic.key)
        ? badges.filter((b) => b !== e.cosmetic.key)
        : [...badges, e.cosmetic.key];
      setActiveCosmetics({ activeBadges: next });
      await cosmeticService.setActiveCosmetic('activeBadges', next as unknown as string).catch(() => {});
      return;
    }
    const active = isActive(e);
    const value = active ? null : e.cosmetic.key;
    const slotKey =
      type === 'AVATAR_FRAME' ? 'avatarFrame' as const :
      type === 'NAME_EFFECT' ? 'nameEffect' as const :
      type === 'TAG_STYLE' ? 'tagStyle' as const :
      type === 'PROFILE_THEME' ? 'profileTheme' as const :
      type === 'BANNER' ? 'banner' as const : null;
    if (!slotKey) return;
    setActiveCosmetics({ [slotKey]: value });
    await cosmeticService.setActiveCosmetic(slotKey, value).catch(() => {});
  };

  if (entitlementsLoading) {
    return (
      <div className="space-y-4 p-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-32 rounded bg-surface-700 animate-pulse" />
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="h-24 rounded-xl bg-surface-700 animate-pulse" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (entitlements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <Package size={48} className="mb-4 opacity-50" />
        <p className="text-sm">Henüz kozmetiğin yok</p>
        <p className="text-xs text-zinc-600 mt-1">Mağazadan kozmetik satın alabilirsin</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 overflow-y-auto max-h-[70vh] scrollbar-thin">
      {Array.from(grouped.entries()).map(([type, items]) => (
        <div key={type}>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {typeLabels[type]} ({items.length})
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {items.map((ent) => {
              const active = isActive(ent);
              return (
                <button
                  key={ent.id}
                  onClick={() => handleToggle(ent)}
                  className={cn(
                    'group relative flex flex-col items-center gap-1.5 rounded-xl p-3 transition-all border',
                    active
                      ? 'bg-brand-500/10 border-brand-500/30'
                      : 'bg-surface-700 border-surface-600 hover:border-surface-500',
                  )}
                >
                  {/* Preview */}
                  <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-surface-800">
                    {ent.cosmetic.previewUrl ? (
                      <Image
                        src={ent.cosmetic.previewUrl}
                        alt={ent.cosmetic.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-lg font-bold text-zinc-600">
                        {ent.cosmetic.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <span className="text-[10px] font-medium text-zinc-300 text-center leading-tight line-clamp-1">
                    {ent.cosmetic.name}
                  </span>

                  {/* Active indicator */}
                  {active && (
                    <div className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 shadow-glow-brand">
                      <Check size={10} className="text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
