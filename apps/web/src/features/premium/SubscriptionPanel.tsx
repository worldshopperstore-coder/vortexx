'use client';

import { useEffect } from 'react';
import { Crown, Zap, ExternalLink, CreditCard, Calendar, ArrowRight } from 'lucide-react';
import { usePremiumStore } from '@/stores/premium.store';
import { useUIStore } from '@/stores/ui.store';
import { premiumService } from '@/services/premium.service';
import { format } from 'date-fns';

export function SubscriptionPanel() {
  const { subscription, boostInventory, loading, fetchSubscription, fetchBoosts } = usePremiumStore();
  const openNitro = useUIStore((s) => s.openNitroModal);

  useEffect(() => {
    fetchSubscription();
    fetchBoosts();
  }, [fetchSubscription, fetchBoosts]);

  const handleManage = async () => {
    try {
      const { url } = await premiumService.createPortal();
      if (url) window.location.href = url;
    } catch {
      // silent
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const isActive = subscription?.status === 'ACTIVE' || subscription?.status === 'TRIALING';
  const availableBoosts = (boostInventory?.totalBoosts ?? 0) - (boostInventory?.usedBoosts ?? 0);

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h3 className="mb-4 text-lg font-bold text-white">Your Subscription</h3>

        {isActive && subscription ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-purple-500">
                <Crown size={24} className="text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{subscription.price.product.name}</p>
                <p className="text-sm text-zinc-400">
                  ${(subscription.price.amount / 100).toFixed(2)} / {subscription.price.interval}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-surface-700 p-3">
                <p className="text-zinc-400">Status</p>
                <p className="font-medium text-green-400">
                  {subscription.cancelAtPeriodEnd ? 'Cancels at period end' : 'Active'}
                </p>
              </div>
              <div className="rounded-lg bg-surface-700 p-3">
                <p className="text-zinc-400">Next billing</p>
                <p className="font-medium text-white">
                  {format(new Date(subscription.currentPeriodEnd), 'MMM d, yyyy')}
                </p>
              </div>
            </div>

            <button onClick={handleManage} className="btn btn-ghost flex items-center gap-2 text-sm">
              <CreditCard size={16} />
              Manage Subscription
              <ExternalLink size={14} />
            </button>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="mb-3 text-zinc-400">You don&apos;t have an active subscription.</p>
            <button onClick={openNitro} className="btn btn-primary flex items-center gap-2 mx-auto">
              <Zap size={16} />
              Get Vortex Plus or Ultra
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </section>

      {/* Boosts */}
      {boostInventory && (
        <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
          <h3 className="mb-3 text-lg font-bold text-white flex items-center gap-2">
            <Zap size={20} className="text-pink-400" />
            Server Boosts
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-surface-700 p-3">
              <p className="text-2xl font-bold text-white">{boostInventory.totalBoosts}</p>
              <p className="text-xs text-zinc-400">Total</p>
            </div>
            <div className="rounded-lg bg-surface-700 p-3">
              <p className="text-2xl font-bold text-pink-400">{boostInventory.usedBoosts}</p>
              <p className="text-xs text-zinc-400">Used</p>
            </div>
            <div className="rounded-lg bg-surface-700 p-3">
              <p className="text-2xl font-bold text-green-400">{availableBoosts}</p>
              <p className="text-xs text-zinc-400">Available</p>
            </div>
          </div>
        </section>
      )}

      {/* Invoice History */}
      {subscription?.invoices && subscription.invoices.length > 0 && (
        <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
          <h3 className="mb-3 text-lg font-bold text-white flex items-center gap-2">
            <Calendar size={20} className="text-zinc-400" />
            Billing History
          </h3>
          <div className="divide-y divide-surface-600">
            {subscription.invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="text-white">
                    ${(inv.amount / 100).toFixed(2)} {inv.currency.toUpperCase()}
                  </p>
                  <p className="text-xs text-zinc-400">{format(new Date(inv.createdAt), 'MMM d, yyyy')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-green-500/20 px-2 py-0.5 text-xs text-green-400">{inv.status}</span>
                  {inv.pdfUrl && (
                    <a
                      href={inv.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-400 hover:text-brand-300"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
