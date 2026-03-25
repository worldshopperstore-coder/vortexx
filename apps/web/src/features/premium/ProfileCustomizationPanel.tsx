'use client';

import { useEffect, useState, useCallback } from 'react';
import { Palette, Sparkles, Frame, Type, Tag, Check, Lock } from 'lucide-react';
import { cosmeticService } from '@/services/cosmetic.service';
import { usePremiumGate } from '@/hooks/usePremiumGate';
import type { ICosmeticItem, IActiveCosmetics, IUserEntitlement } from '@vortex/types';

type Slot = keyof Omit<IActiveCosmetics, 'activeBadges'>;

const SLOTS: { key: Slot; label: string; icon: typeof Frame; feature?: string }[] = [
  { key: 'avatarFrame', label: 'Avatar Frame', icon: Frame },
  { key: 'nameEffect', label: 'Name Effect', icon: Sparkles, feature: 'nameEffect' },
  { key: 'tagStyle', label: 'Tag Style', icon: Tag, feature: 'customTag' },
  { key: 'profileTheme', label: 'Profile Theme', icon: Palette },
  { key: 'banner', label: 'Banner', icon: Type, feature: 'profileBanner' },
];

export function ProfileCustomizationPanel() {
  const [active, setActive] = useState<IActiveCosmetics | null>(null);
  const [entitlements, setEntitlements] = useState<IUserEntitlement[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot>('avatarFrame');
  const [loading, setLoading] = useState(true);
  const { hasFeature, requireFeature } = usePremiumGate();

  useEffect(() => {
    Promise.all([cosmeticService.getActiveCosmetics(), cosmeticService.getMyEntitlements()])
      .then(([act, ent]) => { setActive(act); setEntitlements(ent); })
      .finally(() => setLoading(false));
  }, []);

  const ownedForSlot = entitlements.filter((e) => {
    const typeMap: Record<string, string> = {
      avatarFrame: 'AVATAR_FRAME',
      nameEffect: 'NAME_EFFECT',
      tagStyle: 'TAG_STYLE',
      profileTheme: 'PROFILE_THEME',
      banner: 'BANNER',
    };
    return e.cosmetic.type === typeMap[selectedSlot];
  });

  const handleEquip = useCallback(async (slot: Slot, cosmeticKey: string | null) => {
    const slotConfig = SLOTS.find((s) => s.key === slot);
    if (slotConfig?.feature && !requireFeature(slotConfig.feature)) return;

    await cosmeticService.setActiveCosmetic(slot, cosmeticKey);
    setActive((prev) => prev ? { ...prev, [slot]: cosmeticKey } : prev);
  }, [requireFeature]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h3 className="mb-4 text-lg font-bold text-white flex items-center gap-2">
          <Palette size={20} className="text-brand-400" />
          Profile Customization
        </h3>

        {/* Slot tabs */}
        <div className="mb-4 flex gap-1 rounded-lg bg-surface-700 p-1">
          {SLOTS.map((slot) => {
            const Icon = slot.icon;
            const isActive = selectedSlot === slot.key;
            const locked = slot.feature ? !hasFeature(slot.feature) : false;

            return (
              <button
                key={slot.key}
                onClick={() => setSelectedSlot(slot.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {locked ? <Lock size={12} /> : <Icon size={12} />}
                {slot.label}
              </button>
            );
          })}
        </div>

        {/* Currently equipped */}
        <div className="mb-4 rounded-lg bg-surface-700 p-3">
          <p className="text-xs text-zinc-500 mb-1">Currently equipped</p>
          <p className="text-sm font-medium text-white">
            {active?.[selectedSlot] ? (
              <span className="inline-flex items-center gap-1.5">
                <Check size={14} className="text-green-400" />
                {active[selectedSlot]}
              </span>
            ) : (
              <span className="text-zinc-500">None</span>
            )}
          </p>
        </div>

        {/* Available items for slot */}
        {ownedForSlot.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-zinc-400">No items owned for this slot.</p>
            <p className="mt-1 text-xs text-zinc-500">
              Purchase cosmetics from the shop or subscribe to unlock.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {/* None option */}
            <button
              onClick={() => handleEquip(selectedSlot, null)}
              className={`rounded-lg border p-3 text-center transition-colors ${
                !active?.[selectedSlot]
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-surface-600 bg-surface-700 hover:border-surface-500'
              }`}
            >
              <p className="text-xs font-medium text-zinc-300">None</p>
            </button>

            {ownedForSlot.map((ent) => {
              const isEquipped = active?.[selectedSlot] === ent.cosmetic.key;
              return (
                <button
                  key={ent.id}
                  onClick={() => handleEquip(selectedSlot, ent.cosmetic.key)}
                  className={`rounded-lg border p-3 text-center transition-colors ${
                    isEquipped
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-surface-600 bg-surface-700 hover:border-surface-500'
                  }`}
                >
                  {ent.cosmetic.previewUrl && (
                    <img
                      src={ent.cosmetic.previewUrl}
                      alt={ent.cosmetic.name}
                      className="mx-auto mb-2 h-12 w-12 rounded object-cover"
                    />
                  )}
                  <p className="text-xs font-medium text-white truncate">{ent.cosmetic.name}</p>
                  {isEquipped && (
                    <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] text-brand-400">
                      <Check size={10} /> Equipped
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
