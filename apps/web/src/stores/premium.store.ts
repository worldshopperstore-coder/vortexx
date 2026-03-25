import { create } from 'zustand';
import { premiumService, ISubscription, IBoostInventory } from '@/services/premium.service';

interface PremiumState {
  subscription: ISubscription | null;
  boostInventory: IBoostInventory | null;
  loading: boolean;

  fetchSubscription: () => Promise<void>;
  fetchBoosts: () => Promise<void>;
  reset: () => void;
}

export const usePremiumStore = create<PremiumState>((set) => ({
  subscription: null,
  boostInventory: null,
  loading: false,

  fetchSubscription: async () => {
    set({ loading: true });
    try {
      const sub = await premiumService.getSubscription();
      set({ subscription: sub });
    } finally {
      set({ loading: false });
    }
  },

  fetchBoosts: async () => {
    try {
      const inv = await premiumService.getBoosts();
      set({ boostInventory: inv });
    } catch {
      // ignore if no boosts
    }
  },

  reset: () => set({ subscription: null, boostInventory: null, loading: false }),
}));
