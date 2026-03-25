import { api } from './api';
import type { ICosmeticItem, IUserEntitlement, IActiveCosmetics } from '@vortex/types';

export const cosmeticService = {
  async getCatalog(): Promise<ICosmeticItem[]> {
    const { data } = await api.get('/cosmetics/catalog');
    return data.data as ICosmeticItem[];
  },

  async getMyEntitlements(): Promise<IUserEntitlement[]> {
    const { data } = await api.get('/cosmetics/my-entitlements');
    return data.data as IUserEntitlement[];
  },

  async getActiveCosmetics(): Promise<IActiveCosmetics> {
    const { data } = await api.get('/cosmetics/active');
    return data.data as IActiveCosmetics;
  },

  async setActiveCosmetic(slot: keyof IActiveCosmetics, value: string | null): Promise<void> {
    await api.patch('/cosmetics/active', { slot, value });
  },

  async purchaseCosmetic(cosmeticId: string): Promise<IUserEntitlement> {
    const { data } = await api.post(`/cosmetics/${cosmeticId}/purchase`);
    return data.data as IUserEntitlement;
  },
};
