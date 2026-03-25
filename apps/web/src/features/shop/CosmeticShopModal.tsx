'use client';

import { useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useCosmeticStore } from '@/stores/cosmetic.store';
import { cosmeticService } from '@/services/cosmetic.service';
import { CosmeticCard } from './CosmeticCard';
import { CosmeticDetailModal } from './CosmeticDetailModal';
import { InventoryPanel } from './InventoryPanel';
import { CosmeticType } from '@vortex/types';

const CATEGORIES: { value: CosmeticType | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Hepsi' },
  { value: CosmeticType.AVATAR_FRAME, label: 'Avatar Çerçeveleri' },
  { value: CosmeticType.NAME_EFFECT, label: 'İsim Efektleri' },
  { value: CosmeticType.TAG_STYLE, label: 'Tag Stilleri' },
  { value: CosmeticType.PROFILE_THEME, label: 'Profil Temaları' },
  { value: CosmeticType.BADGE, label: 'Rozetler' },
  { value: CosmeticType.BANNER, label: 'Banner\'lar' },
];

export function CosmeticShopModal() {
  const isOpen = useUIStore((s) => s.cosmeticShopModal);
  const closeModals = useUIStore((s) => s.closeModals);
  const {
    catalog,
    catalogLoading,
    selectedCategory,
    previewingItem,
    setCatalog,
    setCatalogLoading,
    setSelectedCategory,
    setPreviewingItem,
  } = useCosmeticStore();

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'shop' | 'inventory'>('shop');

  useEffect(() => {
    if (!isOpen) return;
    setCatalogLoading(true);
    cosmeticService
      .getCatalog()
      .then(setCatalog)
      .catch(() => {})
      .finally(() => setCatalogLoading(false));
  }, [isOpen, setCatalog, setCatalogLoading]);

  if (!isOpen) return null;

  const filtered = catalog.filter((item) => {
    if (selectedCategory !== 'ALL' && item.type !== selectedCategory) return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeModals} />

      {/* Modal */}
      <div className="relative z-10 flex h-[85vh] w-[900px] max-w-[95vw] flex-col overflow-hidden rounded-2xl bg-surface-800/95 backdrop-blur-premium border border-white/5 shadow-depth-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-premium">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Kozmetik Mağaza</h2>
              <p className="text-xs text-zinc-500">Profilini özelleştir, tarzını yarat</p>
            </div>
          </div>
          <button
            onClick={closeModals}
            className="rounded-full p-2 text-zinc-400 hover:bg-surface-600 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-surface-700 px-6">
          <button
            onClick={() => setTab('shop')}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
              tab === 'shop'
                ? 'border-brand-500 text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200',
            )}
          >
            Mağaza
          </button>
          <button
            onClick={() => setTab('inventory')}
            className={cn(
              'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
              tab === 'inventory'
                ? 'border-brand-500 text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200',
            )}
          >
            Envanterim
          </button>
        </div>

        {tab === 'inventory' ? (
          <InventoryPanel />
        ) : (
          <>
        {/* Search + Categories */}
        <div className="border-b border-surface-700 px-6 py-3 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Kozmetik ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg bg-surface-700 py-2 pl-9 pr-4 text-sm text-white placeholder:text-zinc-500 outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Category tabs */}
          <div className="flex gap-1 overflow-x-auto scrollbar-thin">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  selectedCategory === cat.value
                    ? 'gradient-premium text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-surface-600',
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
          {catalogLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-48 rounded-xl bg-surface-700 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-4 opacity-50">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <p className="text-sm">Kozmetik bulunamadı</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <CosmeticCard
                  key={item.id}
                  item={item}
                  onClick={() => setPreviewingItem(item)}
                />
              ))}
            </div>
          )}
        </div>
          </>
        )}
      </div>

      {/* Detail modal overlay */}
      {previewingItem && (
        <CosmeticDetailModal
          item={previewingItem}
          onClose={() => setPreviewingItem(null)}
        />
      )}
    </div>
  );
}
