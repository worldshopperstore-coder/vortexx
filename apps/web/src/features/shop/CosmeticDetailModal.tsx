'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCosmeticStore } from '@/stores/cosmetic.store';
import { cosmeticService } from '@/services/cosmetic.service';
import type { ICosmeticItem, CosmeticRarity } from '@vortex/types';
import toast from 'react-hot-toast';

const rarityLabels: Record<CosmeticRarity, string> = {
  COMMON: 'Sıradan',
  UNCOMMON: 'Nadir Değil',
  RARE: 'Nadir',
  EPIC: 'Destansı',
  LEGENDARY: 'Efsanevi',
};

const rarityColors: Record<CosmeticRarity, string> = {
  COMMON: 'text-zinc-400',
  UNCOMMON: 'text-green-400',
  RARE: 'text-blue-400',
  EPIC: 'text-purple-400',
  LEGENDARY: 'text-amber-400',
};

const typeLabels: Record<string, string> = {
  AVATAR_FRAME: 'Avatar Çerçevesi',
  NAME_EFFECT: 'İsim Efekti',
  TAG_STYLE: 'Tag Stili',
  PROFILE_THEME: 'Profil Teması',
  BADGE: 'Rozet',
  BANNER: 'Banner',
};

interface CosmeticDetailModalProps {
  item: ICosmeticItem;
  onClose: () => void;
}

export function CosmeticDetailModal({ item, onClose }: CosmeticDetailModalProps) {
  const [purchasing, setPurchasing] = useState(false);
  const ownsCosmetic = useCosmeticStore((s) => s.ownsCosmetic);
  const addEntitlement = useCosmeticStore((s) => s.addEntitlement);
  const owned = ownsCosmetic(item.id);

  const handlePurchase = async () => {
    if (owned || purchasing) return;
    setPurchasing(true);
    try {
      const entitlement = await cosmeticService.purchaseCosmetic(item.id);
      addEntitlement(entitlement);
      toast.success(`${item.name} satın alındı!`);
    } catch {
      toast.error('Satın alma başarısız oldu');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative z-10 w-96 max-w-[90vw] overflow-hidden rounded-2xl bg-surface-800 border border-surface-600 shadow-depth-lg">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-zinc-400 hover:bg-surface-700 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        {/* Preview */}
        <div className="relative aspect-video w-full overflow-hidden bg-surface-900">
          {item.previewUrl ? (
            <Image
              src={item.previewUrl}
              alt={item.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-5xl font-bold text-zinc-700">
                {item.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          {/* Rarity glow */}
          {item.rarity === 'LEGENDARY' && (
            <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent animate-glow-pulse" />
          )}
          {item.rarity === 'EPIC' && (
            <div className="absolute inset-0 bg-gradient-to-t from-purple-500/10 to-transparent animate-glow-pulse" />
          )}
        </div>

        {/* Info */}
        <div className="p-5 space-y-4">
          {/* Title row */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={cn('text-[10px] font-bold uppercase tracking-wider', rarityColors[item.rarity])}>
                {rarityLabels[item.rarity]}
              </span>
              <span className="text-[10px] text-zinc-600">•</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wide">
                {typeLabels[item.type] ?? item.type}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">{item.name}</h3>
          </div>

          {/* Description */}
          {item.description && (
            <p className="text-sm text-zinc-400 leading-relaxed">{item.description}</p>
          )}

          {/* Limited tag */}
          {item.isLimited && (
            <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2">
              <span className="text-xs font-semibold text-red-400">Sınırlı Sürüm</span>
              {item.availableUntil && (
                <span className="text-[10px] text-red-400/60">
                  {new Date(item.availableUntil).toLocaleDateString('tr-TR')} tarihine kadar
                </span>
              )}
            </div>
          )}

          {/* Tier requirement */}
          {item.requiredTier !== 'NONE' && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>
                <span className="text-brand-400 font-medium">
                  {item.requiredTier === 'VORTEX_ULTRA' ? 'Vortex Ultra' : 'Vortex Plus'}
                </span>
                {' '}aboneliği gerekli
              </span>
            </div>
          )}

          {/* Action */}
          <div className="pt-1">
            {owned ? (
              <button
                disabled
                className="w-full rounded-xl bg-green-500/20 border border-green-500/30 py-2.5 text-sm font-semibold text-green-400"
              >
                Sahipsin
              </button>
            ) : item.price === 0 ? (
              <button
                disabled
                className="w-full rounded-xl bg-surface-700 py-2.5 text-sm font-medium text-zinc-500"
              >
                Aboneliğe Dahil
              </button>
            ) : (
              <button
                onClick={handlePurchase}
                disabled={purchasing}
                className={cn(
                  'w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-all',
                  'btn-premium',
                  purchasing && 'opacity-60 cursor-not-allowed',
                )}
              >
                {purchasing ? 'İşleniyor...' : `${item.price} VP ile Satın Al`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
