'use client';

import { useEffect, useState } from 'react';
import { Receipt, ExternalLink, Search, Filter } from 'lucide-react';
import { premiumService, IInvoice } from '@/services/premium.service';
import { format } from 'date-fns';

const STATUS_COLORS: Record<string, string> = {
  paid: 'bg-green-500/20 text-green-400',
  unpaid: 'bg-red-500/20 text-red-400',
  void: 'bg-zinc-500/20 text-zinc-400',
};

export function BillingHistoryPanel() {
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    premiumService.getBillingHistory()
      .then(setInvoices)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const filtered = invoices
    .filter((inv) => filter === 'all' || inv.status === filter)
    .filter((inv) =>
      !search || inv.stripeId.includes(search) || inv.currency.includes(search.toLowerCase()),
    );

  const totalSpent = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h3 className="mb-4 text-lg font-bold text-white flex items-center gap-2">
          <Receipt size={20} className="text-brand-400" />
          Billing History
        </h3>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-surface-700 p-3">
            <p className="text-2xl font-bold text-white">{invoices.length}</p>
            <p className="text-xs text-zinc-400">Total Invoices</p>
          </div>
          <div className="rounded-lg bg-surface-700 p-3">
            <p className="text-2xl font-bold text-green-400">
              ${(totalSpent / 100).toFixed(2)}
            </p>
            <p className="text-xs text-zinc-400">Total Spent</p>
          </div>
          <div className="rounded-lg bg-surface-700 p-3">
            <p className="text-2xl font-bold text-red-400">
              {invoices.filter((i) => i.status === 'unpaid').length}
            </p>
            <p className="text-xs text-zinc-400">Unpaid</p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg bg-surface-700 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <div className="flex rounded-lg bg-surface-700 p-0.5">
          {(['all', 'paid', 'unpaid'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === f ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Invoice List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-surface-600 bg-surface-800 p-8 text-center">
          <Filter size={32} className="mx-auto mb-2 text-zinc-500" />
          <p className="text-zinc-400">No invoices found</p>
        </div>
      ) : (
        <section className="rounded-xl border border-surface-600 bg-surface-800 divide-y divide-surface-600">
          {filtered.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between px-5 py-3.5">
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-white">
                  ${(inv.amount / 100).toFixed(2)}{' '}
                  <span className="text-zinc-500">{inv.currency.toUpperCase()}</span>
                </p>
                <p className="text-xs text-zinc-500 font-mono">{inv.stripeId}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-400">
                  {format(new Date(inv.createdAt), 'MMM d, yyyy')}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[inv.status] ?? STATUS_COLORS.void}`}>
                  {inv.status}
                </span>
                {inv.pdfUrl && (
                  <a
                    href={inv.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
