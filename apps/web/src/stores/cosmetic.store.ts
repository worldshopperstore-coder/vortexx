import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ICosmeticItem, IUserEntitlement, IActiveCosmetics, CosmeticType } from '@vortex/types';

interface CosmeticState {
  // Catalog
  catalog: ICosmeticItem[];
  catalogLoading: boolean;

  // User inventory
  entitlements: IUserEntitlement[];
  entitlementsLoading: boolean;

  // Active cosmetics
  activeCosmetics: IActiveCosmetics;

  // Shop UI
  selectedCategory: CosmeticType | 'ALL';
  previewingItem: ICosmeticItem | null;

  // Actions
  setCatalog: (items: ICosmeticItem[]) => void;
  setCatalogLoading: (loading: boolean) => void;
  setEntitlements: (items: IUserEntitlement[]) => void;
  setEntitlementsLoading: (loading: boolean) => void;
  setActiveCosmetics: (cosmetics: Partial<IActiveCosmetics>) => void;
  setSelectedCategory: (cat: CosmeticType | 'ALL') => void;
  setPreviewingItem: (item: ICosmeticItem | null) => void;
  ownsCosmetic: (cosmeticId: string) => boolean;
  addEntitlement: (entitlement: IUserEntitlement) => void;
}

const defaultCosmetics: IActiveCosmetics = {
  avatarFrame: null,
  nameEffect: null,
  tagStyle: null,
  profileTheme: null,
  activeBadges: [],
  banner: null,
};

export const useCosmeticStore = create<CosmeticState>()(
  persist(
    (set, get) => ({
      catalog: [],
      catalogLoading: false,
      entitlements: [],
      entitlementsLoading: false,
      activeCosmetics: { ...defaultCosmetics },
      selectedCategory: 'ALL',
      previewingItem: null,

      setCatalog: (items) => set({ catalog: items }),
      setCatalogLoading: (loading) => set({ catalogLoading: loading }),
      setEntitlements: (items) => set({ entitlements: items }),
      setEntitlementsLoading: (loading) => set({ entitlementsLoading: loading }),

      setActiveCosmetics: (cosmetics) =>
        set((s) => ({
          activeCosmetics: { ...s.activeCosmetics, ...cosmetics },
        })),

      setSelectedCategory: (cat) => set({ selectedCategory: cat }),
      setPreviewingItem: (item) => set({ previewingItem: item }),

      ownsCosmetic: (cosmeticId) =>
        get().entitlements.some(
          (e) => e.cosmeticId === cosmeticId && (!e.expiresAt || new Date(e.expiresAt) > new Date()),
        ),

      addEntitlement: (entitlement) =>
        set((s) => ({ entitlements: [...s.entitlements, entitlement] })),
    }),
    {
      name: 'vortex-cosmetics',
      partialize: (s) => ({ activeCosmetics: s.activeCosmetics }),
    },
  ),
);
