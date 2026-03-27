'use client';

import { useState, useEffect, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Check, Zap, Crown, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useUIStore } from '@/stores/ui.store';
import { premiumService } from '@/services/premium.service';

interface StripePlan {
  id: string;
  name: string;
  tier: string;
  prices: { id: string; stripeId: string; unitAmount: number; currency: string; interval: string }[];
}

const PLAN_META: Record<string, { icon: typeof Zap; color: string; featured?: boolean; features: string[] }> = {
  VORTEX_PLUS: {
    icon: Zap,
    color: 'from-brand-500 to-purple-500',
    features: [
      'Animated avatar & banner',
      '100 MB file uploads',
      'Custom emoji everywhere',
      '2 server boosts included',
      'HD video streaming',
      'Priority support',
    ],
  },
  VORTEX_ULTRA: {
    icon: Crown,
    color: 'from-yellow-400 to-orange-500',
    featured: true,
    features: [
      'Everything in Plus',
      '500 MB file uploads',
      'Custom profile themes',
      '4 server boosts included',
      'Early access to features',
      'Exclusive Ultra badge',
    ],
  },
};

export function NitroModal() {
  const { nitroModal, setNitroModal } = useUIStore();
  const [billingPeriod, setBillingPeriod] = useState<'month' | 'year'>('month');
  const [products, setProducts] = useState<StripePlan[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    if (!nitroModal) return;
    setLoadingProducts(true);
    premiumService.getProducts()
      .then((p) => setProducts(p))
      .catch(() => {})
      .finally(() => setLoadingProducts(false));
  }, [nitroModal]);

  const plans = useMemo(() => {
    return products
      .filter((p) => p.tier !== 'NONE')
      .map((p) => {
        const meta = PLAN_META[p.tier] ?? PLAN_META.VORTEX_PLUS;
        const monthlyPrice = p.prices.find((pr) => pr.interval === 'month');
        const yearlyPrice = p.prices.find((pr) => pr.interval === 'year');
        const selectedPrice = billingPeriod === 'year' ? yearlyPrice : monthlyPrice;

        return {
          id: p.id,
          name: p.name,
          tier: p.tier,
          priceId: selectedPrice?.stripeId ?? '',
          displayPrice: selectedPrice
            ? `$${(selectedPrice.unitAmount / 100).toFixed(2)}`
            : '$0.00',
          period: billingPeriod === 'year' ? '/year' : '/month',
          ...meta,
        };
      })
      .sort((a, b) => (a.tier === 'VORTEX_PLUS' ? -1 : 1));
  }, [products, billingPeriod]);

  const { mutate: checkout, isPending } = useMutation({
    mutationFn: async (priceId: string) => {
      if (!priceId) return;
      const result = await premiumService.createCheckout(priceId);
      if (result?.url) window.location.href = result.url;
    },
  });

  return (
    <Modal
      open={nitroModal}
      onClose={() => setNitroModal(false)}
      title="Vortex Plus & Ultra"
      className="max-w-2xl"
    >
      <p className="mb-4 text-sm text-zinc-400">
        Level up your experience with exclusive features, extra perks, and server boosts.
      </p>

      {/* Billing toggle */}
      <div className="mb-6 flex items-center justify-center gap-3">
        <button
          onClick={() => setBillingPeriod('month')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            billingPeriod === 'month' ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBillingPeriod('year')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            billingPeriod === 'year' ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Yearly <span className="ml-1 text-[10px] text-green-400 font-bold">SAVE 16%</span>
        </button>
      </div>

      {loadingProducts ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-xl border ${
                  plan.featured ? 'border-yellow-400/50 bg-surface-700' : 'border-surface-600 bg-surface-800'
                } p-5`}
              >
                {plan.featured && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-yellow-400 px-3 py-0.5 text-[11px] font-bold text-black">
                    MOST POPULAR
                  </span>
                )}

                <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${plan.color}`}>
                  <Icon size={20} className="text-white" />
                </div>

                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="mb-4 text-2xl font-bold text-white">
                  {plan.displayPrice}
                  <span className="text-sm font-normal text-zinc-400">{plan.period}</span>
                </p>

                <ul className="mb-5 flex flex-col gap-1.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check size={14} className="flex-shrink-0 text-green-400" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => checkout(plan.priceId)}
                  disabled={isPending || !plan.priceId}
                  className={`btn w-full ${plan.featured ? 'btn-primary' : 'btn-ghost border border-surface-500'}`}
                >
                  {isPending ? 'Redirecting...' : `Get ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
