'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowUpRight, ArrowDownRight, XCircle, AlertTriangle, Check, Crown, Zap, RefreshCw } from 'lucide-react';
import { usePremiumStore } from '@/stores/premium.store';
import { premiumService } from '@/services/premium.service';

const TIER_ORDER = ['NONE', 'VORTEX_PLUS', 'VORTEX_ULTRA'];

const PLAN_DETAILS: Record<string, { name: string; icon: typeof Crown; color: string; features: string[] }> = {
  VORTEX_PLUS: {
    name: 'Vortex Plus',
    icon: Zap,
    color: 'from-brand-500 to-purple-500',
    features: ['Animated avatar & banner', '50 MB uploads', '2 server boosts', 'HD video', 'Priority support'],
  },
  VORTEX_ULTRA: {
    name: 'Vortex Ultra',
    icon: Crown,
    color: 'from-yellow-400 to-orange-500',
    features: [
      'Everything in Plus',
      '500 MB uploads',
      '4 server boosts',
      'Animated name',
      'Custom tag',
      'Profile themes',
      'Exclusive badge',
      'Early access',
    ],
  },
};

export function BillingSettingsPanel() {
  const { subscription, fetchSubscription } = usePremiumStore();
  const [showConfirm, setShowConfirm] = useState<'cancel' | null>(null);

  const isActive = subscription?.status === 'ACTIVE' || subscription?.status === 'TRIALING';
  const currentTier = isActive ? (subscription?.price?.product?.name?.includes('Ultra') ? 'VORTEX_ULTRA' : 'VORTEX_PLUS') : 'NONE';
  const currentTierIdx = TIER_ORDER.indexOf(currentTier);

  const { mutate: handlePortal, isPending: portalPending } = useMutation({
    mutationFn: async () => {
      const result = await premiumService.createPortal();
      if (result?.url) window.location.href = result.url;
    },
  });

  return (
    <div className="space-y-6">
      {/* Current Plan Overview */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h3 className="mb-4 text-lg font-bold text-white">Plan Management</h3>

        {isActive && subscription ? (
          <div className="space-y-4">
            {/* Status badges */}
            <div className="flex items-center gap-2">
              {subscription.cancelAtPeriodEnd ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-400">
                  <AlertTriangle size={12} /> Cancels at period end
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">
                  <Check size={12} /> Active
                </span>
              )}
              {subscription.status === 'PAST_DUE' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-1 text-xs font-medium text-red-400">
                  <AlertTriangle size={12} /> Payment issue
                </span>
              )}
            </div>

            {/* Plan comparison */}
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(PLAN_DETAILS).map(([tier, detail]) => {
                const Icon = detail.icon;
                const tierIdx = TIER_ORDER.indexOf(tier);
                const isCurrent = tier === currentTier;
                const isUpgrade = tierIdx > currentTierIdx;
                const isDowngrade = tierIdx < currentTierIdx;

                return (
                  <div
                    key={tier}
                    className={`rounded-xl border p-4 ${
                      isCurrent ? 'border-brand-500 bg-brand-500/10' : 'border-surface-600 bg-surface-700'
                    }`}
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${detail.color}`}>
                        <Icon size={16} className="text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{detail.name}</p>
                        {isCurrent && <span className="text-[10px] text-brand-400">Current plan</span>}
                      </div>
                    </div>

                    <ul className="mb-3 space-y-1">
                      {detail.features.slice(0, 4).map((f) => (
                        <li key={f} className="flex items-center gap-1.5 text-xs text-zinc-300">
                          <Check size={10} className="text-green-400 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                      {detail.features.length > 4 && (
                        <li className="text-[10px] text-zinc-500">+{detail.features.length - 4} more</li>
                      )}
                    </ul>

                    {!isCurrent && (
                      <button
                        onClick={() => handlePortal()}
                        disabled={portalPending}
                        className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                          isUpgrade
                            ? 'bg-brand-500 text-white hover:bg-brand-600'
                            : 'bg-surface-600 text-zinc-300 hover:bg-surface-500'
                        }`}
                      >
                        {isUpgrade ? (
                          <span className="inline-flex items-center gap-1"><ArrowUpRight size={12} /> Upgrade</span>
                        ) : (
                          <span className="inline-flex items-center gap-1"><ArrowDownRight size={12} /> Downgrade</span>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2 border-t border-surface-600">
              <button
                onClick={() => handlePortal()}
                disabled={portalPending}
                className="btn btn-ghost text-sm flex items-center gap-1.5"
              >
                <RefreshCw size={14} />
                Manage via Stripe
              </button>
              {!subscription.cancelAtPeriodEnd && (
                <button
                  onClick={() => setShowConfirm('cancel')}
                  className="btn text-sm text-red-400 hover:text-red-300 flex items-center gap-1.5"
                >
                  <XCircle size={14} />
                  Cancel subscription
                </button>
              )}
            </div>

            {/* Cancel confirmation */}
            {showConfirm === 'cancel' && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <p className="mb-3 text-sm text-red-300">
                  Your subscription will remain active until the end of the current billing period.
                  After that, premium features and cosmetics will be deactivated.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => { handlePortal(); setShowConfirm(null); }}
                    className="rounded-lg bg-red-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-red-600"
                  >
                    Proceed to cancel
                  </button>
                  <button
                    onClick={() => setShowConfirm(null)}
                    className="rounded-lg bg-surface-600 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-surface-500"
                  >
                    Keep subscription
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-zinc-400">No active subscription. Choose a plan to get started.</p>
        )}
      </section>
    </div>
  );
}
