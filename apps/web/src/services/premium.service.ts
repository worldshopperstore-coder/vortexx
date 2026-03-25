import { api } from './api';

export interface ISubscription {
  id: string;
  stripeId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  price: {
    id: string;
    amount: number;
    currency: string;
    interval: string;
    product: {
      id: string;
      name: string;
      description: string | null;
    };
  };
  invoices: IInvoice[];
}

export interface IInvoice {
  id: string;
  stripeId: string;
  amount: number;
  currency: string;
  status: string;
  pdfUrl: string | null;
  createdAt: string;
}

export interface IBoostInventory {
  id: string;
  userId: string;
  totalBoosts: number;
  usedBoosts: number;
}

export const premiumService = {
  async getSubscription(): Promise<ISubscription | null> {
    const { data } = await api.get('/premium/subscription');
    return data.data ?? data ?? null;
  },

  async createCheckout(priceId: string) {
    const successUrl = `${window.location.origin}/settings?tab=premium&success=1`;
    const cancelUrl = `${window.location.origin}/settings?tab=premium&canceled=1`;
    const { data } = await api.post('/premium/checkout', { priceId, successUrl, cancelUrl });
    return data.data ?? data;
  },

  async createPortal() {
    const returnUrl = `${window.location.origin}/settings?tab=premium`;
    const { data } = await api.post('/premium/portal', { returnUrl });
    return data.data ?? data;
  },

  async getBoosts(): Promise<IBoostInventory | null> {
    const { data } = await api.get('/premium/boosts');
    return data.data ?? data ?? null;
  },

  async getUserBoosts() {
    const { data } = await api.get('/premium/boosts/active');
    return data.data ?? data ?? [];
  },

  async getServerBoosts(serverId: string) {
    const { data } = await api.get(`/premium/servers/${serverId}/boosts`);
    return data.data ?? data ?? [];
  },

  async purchaseExtraBoosts(count: number) {
    const { data } = await api.post('/premium/boosts/purchase', { count });
    return data.data ?? data;
  },

  async boostServer(serverId: string, count = 1) {
    const { data } = await api.post(`/premium/servers/${serverId}/boost`, { count });
    return data.data ?? data;
  },

  async unboostServer(serverId: string) {
    const { data } = await api.delete(`/premium/servers/${serverId}/boost`);
    return data.data ?? data;
  },

  async getBillingHistory(): Promise<IInvoice[]> {
    const { data } = await api.get('/premium/billing-history');
    return data.data ?? data ?? [];
  },

  async getProducts() {
    const { data } = await api.get('/premium/products');
    return data.data ?? data ?? [];
  },
};
