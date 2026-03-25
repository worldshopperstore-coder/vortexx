'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useCosmeticStore } from '@/stores/cosmetic.store';
import type { ICosmeticItem, CosmeticRarity } from '@vortex/types';

const rarityStyles: Record<CosmeticRarity, { border: string; badge: string; label: string }> = {
  COMMON: { border: 'border-zinc-600', badge: 'bg-zinc-600', label: 'Sıradan' },
  UNCOMMON: { border: 'border-green-500/40', badge: 'bg-green-600', label: 'Nadir Değil' },
  RARE: { border: 'border-blue-500/40', badge: 'bg-blue-600', label: 'Nadir' },
  EPIC: { border: 'border-purple-500/40', badge: 'bg-purple-600', label: 'Destansı' },
  LEGENDARY: { border: 'border-amber-500/40', badge: 'bg-gradient-to-r from-amber-500 to-orange-500', label: 'Efsanevi' },
};

const typeLabels: Record<string, string> = {
  AVATAR_FRAME: 'Çerçeve',
  NAME_EFFECT: 'İsim Efekti',
  TAG_STYLE: 'Tag Stili',
  PROFILE_THEME: 'Tema',
  BADGE: 'Rozet',
  BANNER: 'Banner',
};

interface CosmeticCardProps {
  item: ICosmeticItem;
  onClick: () => void;
}

export function CosmeticCard({ item, onClick }: CosmeticCardProps) {
  const ownsCosmetic = useCosmeticStore((s) => s.ownsCosmetic);
  const owned = ownsCosmetic(item.id);
  const rarity = rarityStyles[item.rarity] ?? rarityStyles.COMMON;

  return (
    <button
      onClick={onClick}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-200',
        'bg-surface-700/50 hover:bg-surface-700 hover:shadow-depth-sm',
        rarity.border,
        item.rarity === 'LEGENDARY' && 'hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]',
        item.rarity === 'EPIC' && 'hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]',
      )}
    >
      {/* Preview */}
      <div className="relative aspect-square w-full overflow-hidden bg-surface-800">
        {item.previewUrl ? (
          <Image
            src={item.previewUrl}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-3xl font-bold text-zinc-700">
              {item.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {/* Rarity badge */}
        <span className={cn('absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider', rarity.badge)}>
          {rarity.label}
        </span>

        {/* Owned indicator */}
        {owned && (
          <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-green-500">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        )}

        {/* Limited banner */}
        {item.isLimited && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-red-600/80 to-transparent px-2 py-1">
            <span className="text-[10px] font-bold text-white uppercase tracking-wide">Sınırlı Sürüm</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1 p-3">
        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">
          {typeLabels[item.type] ?? item.type}
        </span>
        <span className="text-sm font-semibold text-white truncate">{item.name}</span>
        <div className="flex items-center justify-between mt-1">
          {item.price === 0 ? (
            <span className="text-[11px] text-zinc-500 font-medium">Aboneliğe dahil</span>
          ) : (
            <span className="text-sm font-bold text-premium-gold">{item.price} VP</span>
          )}
        </div>
      </div>
    </button>
  );
}
