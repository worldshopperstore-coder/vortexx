'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Check, Zap, Crown } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useUIStore } from '@/stores/ui.store';
import { premiumService } from '@/services/premium.service';

// Price IDs from env — injected at build time
const PRICE_IDS: Record<string, Record<string, string>> = {
  plus: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_PLUS_MONTHLY_PRICE_ID ?? '',
    yearly: process.env.NEXT_PUBLIC_STRIPE_PLUS_YEARLY_PRICE_ID ?? '',
  },
  ultra: {
    monthly: process.env.NEXT_PUBLIC_STRIPE_ULTRA_MONTHLY_PRICE_ID ?? '',
    yearly: process.env.NEXT_PUBLIC_STRIPE_ULTRA_YEARLY_PRICE_ID ?? '',
  },
};

const PLANS = [
  {
    id: 'plus',
    name: 'Vortex Plus',
    price: '$4.99',
    period: '/month',
    color: 'from-brand-500 to-purple-500',
    icon: Zap,
    features: [
      'Animated avatar & banner',
      '100 MB file uploads',
      'Custom emoji everywhere',
      '2 server boosts included',
      'HD video streaming',
      'Priority support',
    ],
  },
  {
    id: 'ultra',
    name: 'Vortex Ultra',
    price: '$9.99',
    period: '/month',
    color: 'from-yellow-400 to-orange-500',
    icon: Crown,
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
];

export function NitroModal() {
  const { nitroModal, setNitroModal } = useUIStore();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const { mutate: checkout, isPending } = useMutation({
    mutationFn: async (tier: string) => {
      const priceId = PRICE_IDS[tier]?.[billingPeriod];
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
          onClick={() => setBillingPeriod('monthly')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            billingPeriod === 'monthly' ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBillingPeriod('yearly')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            billingPeriod === 'yearly' ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Yearly <span className="ml-1 text-[10px] text-green-400 font-bold">SAVE 16%</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {PLANS.map((plan) => {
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
                {billingPeriod === 'yearly'
                  ? `$${(parseFloat(plan.price.slice(1)) * 0.84).toFixed(2)}`
                  : plan.price}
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
                onClick={() => checkout(plan.id)}
                disabled={isPending}
                className={`btn w-full ${plan.featured ? 'btn-primary' : 'btn-ghost border border-surface-500'}`}
              >
                {isPending ? 'Redirecting...' : `Get ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
