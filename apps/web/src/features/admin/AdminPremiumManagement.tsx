'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  CreditCard, TrendingUp, TrendingDown, AlertTriangle,
  Search, ChevronLeft, ChevronRight, X, Eye,
  Ban, RefreshCw, ShieldAlert, DollarSign, Users,
} from 'lucide-react';

type Stats = {
  active: number; pastDue: number; canceled: number;
  totalRevenue: number; monthlyRevenue: number;
  failedPayments: number; recentCancellations: number; churnRate: number;
};

type SubUser = {
  id: string; username: string; tag: string; email: string;
  avatarKey: string | null; premiumTier: string;
};

type SubPrice = {
  id: string; unitAmount: number; currency: string;
  interval: string; intervalCount: number;
  product: { id: string; name: string; tier: string };
};

type Subscription = {
  id: string; userId: string; stripeId: string; status: string;
  currentPeriodStart: string; currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean; canceledAt: string | null;
  createdAt: string; user: SubUser; price: SubPrice;
};

type Invoice = {
  id: string; stripeId: string; amount: number; currency: string;
  status: string; pdfUrl: string | null; createdAt: string;
};

type SubDetail = Subscription & {
  user: SubUser & { premiumSince: string | null; stripeCustomerId: string | null; createdAt: string };
  price: SubPrice & { product: { id: string; name: string; tier: string; description: string | null } };
  invoices: Invoice[];
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Aktif', PAST_DUE: 'Gecikmiş', CANCELED: 'İptal', INCOMPLETE: 'Eksik',
  INCOMPLETE_EXPIRED: 'Süresi Dolmuş', TRIALING: 'Deneme', UNPAID: 'Ödenmemiş',
};
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-600', PAST_DUE: 'bg-yellow-600', CANCELED: 'bg-zinc-600',
  INCOMPLETE: 'bg-orange-600', UNPAID: 'bg-red-600', TRIALING: 'bg-blue-600',
};
const INVOICE_STATUS: Record<string, string> = {
  paid: 'Ödendi', unpaid: 'Ödenmedi', void: 'İade',
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function formatCurrency(amount: number, currency = 'try') {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency', currency: currency.toUpperCase(), minimumFractionDigits: 2,
  }).format(amount / 100);
}

export default function AdminPremiumManagement() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [selectedSub, setSelectedSub] = useState<SubDetail | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [actionReason, setActionReason] = useState('');
  const [confirmAction, setConfirmAction] = useState<'cancel' | 'refund' | 'fraud' | null>(null);
  const [confirmInvoiceId, setConfirmInvoiceId] = useState<string | null>(null);

  const statsQ = useQuery({
    queryKey: ['admin-premium-stats'],
    queryFn: () => adminService.getPremiumStats(),
  });

  const subsQ = useQuery({
    queryKey: ['admin-premium-subs', page, statusFilter, search],
    queryFn: () => adminService.getPremiumSubscriptions({ page, limit: 20, status: statusFilter || undefined, search: search || undefined }),
  });

  const cancelMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      adminService.cancelPremiumSubscription(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-premium-subs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-premium-stats'] });
      setConfirmAction(null);
      setActionReason('');
      setShowDetail(false);
    },
  });

  const refundMut = useMutation({
    mutationFn: ({ invoiceId, reason }: { invoiceId: string; reason?: string }) =>
      adminService.refundPayment(invoiceId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-premium-subs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-premium-stats'] });
      setConfirmAction(null);
      setConfirmInvoiceId(null);
      setActionReason('');
    },
  });

  const fraudMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      adminService.flagFraud(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-premium-subs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-premium-stats'] });
      setConfirmAction(null);
      setActionReason('');
      setShowDetail(false);
    },
  });

  const stats: Stats = statsQ.data ?? {
    active: 0, pastDue: 0, canceled: 0, totalRevenue: 0,
    monthlyRevenue: 0, failedPayments: 0, recentCancellations: 0, churnRate: 0,
  };

  const subs = subsQ.data?.data ?? [];
  const totalPages = subsQ.data?.totalPages ?? 1;

  async function openDetail(id: string) {
    const detail = await adminService.getPremiumSubscriptionDetail(id);
    setSelectedSub(detail);
    setShowDetail(true);
  }

  function doSearch() {
    setSearch(searchInput);
    setPage(1);
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <CreditCard className="w-6 h-6 text-amber-400" />
        Premium / Ödeme Yönetimi
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Aktif Abonelik" value={stats.active} color="bg-green-600" />
        <StatCard icon={DollarSign} label="Aylık Gelir" value={formatCurrency(stats.monthlyRevenue)} color="bg-amber-600" />
        <StatCard icon={TrendingDown} label="Churn Oranı" value={`%${stats.churnRate}`} color="bg-red-600" />
        <StatCard icon={AlertTriangle} label="Gecikmiş Ödeme" value={stats.pastDue} color="bg-yellow-600" />
        <StatCard icon={TrendingUp} label="Toplam Gelir" value={formatCurrency(stats.totalRevenue)} color="bg-emerald-600" />
        <StatCard icon={Ban} label="İptal (30g)" value={stats.recentCancellations} color="bg-zinc-600" />
        <StatCard icon={AlertTriangle} label="Başarısız Ödeme (30g)" value={stats.failedPayments} color="bg-orange-600" />
        <StatCard icon={CreditCard} label="Toplam İptal" value={stats.canceled} color="bg-zinc-600" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            className="w-full pl-10 pr-10 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            placeholder="Kullanıcı ara..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doSearch()}
          />
          {searchInput && (
            <button onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">Tüm Durumlar</option>
          <option value="ACTIVE">Aktif</option>
          <option value="PAST_DUE">Gecikmiş</option>
          <option value="CANCELED">İptal</option>
          <option value="INCOMPLETE">Eksik</option>
          <option value="UNPAID">Ödenmemiş</option>
        </select>

        <button
          onClick={() => doSearch()}
          className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Ara
        </button>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50 text-zinc-400 text-left">
                <th className="px-4 py-3">Kullanıcı</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Periyot</th>
                <th className="px-4 py-3">Bitiş</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {subs.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">Abonelik bulunamadı</td></tr>
              ) : subs.map((sub: Subscription) => (
                <tr key={sub.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/20">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-white font-medium">{sub.user.username}#{sub.user.tag}</p>
                      <p className="text-xs text-zinc-500">{sub.user.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white">{sub.price.product.name}</p>
                    <p className="text-xs text-zinc-500">
                      {formatCurrency(sub.price.unitAmount, sub.price.currency)} / {sub.price.interval === 'month' ? 'ay' : 'yıl'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs text-white ${STATUS_COLORS[sub.status] ?? 'bg-zinc-600'}`}>
                      {STATUS_LABELS[sub.status] ?? sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {sub.price.interval === 'month' ? 'Aylık' : 'Yıllık'}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {formatDate(sub.currentPeriodEnd)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => openDetail(sub.id)}
                      className="p-1.5 rounded-lg hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                      title="Detay"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-700/50">
            <span className="text-xs text-zinc-500">
              Sayfa {page} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}
                className="p-1.5 rounded-lg hover:bg-zinc-700 text-zinc-400 disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
                className="p-1.5 rounded-lg hover:bg-zinc-700 text-zinc-400 disabled:opacity-30">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetail && selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Abonelik Detayı</h2>
              <button onClick={() => { setShowDetail(false); setConfirmAction(null); }}
                className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {/* User Info */}
            <div className="bg-zinc-800/60 rounded-lg p-4 space-y-2">
              <h3 className="text-sm font-semibold text-zinc-300">Kullanıcı</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p className="text-zinc-400">Kullanıcı Adı</p>
                <p className="text-white">{selectedSub.user.username}#{selectedSub.user.tag}</p>
                <p className="text-zinc-400">E-posta</p>
                <p className="text-white">{selectedSub.user.email}</p>
                <p className="text-zinc-400">Premium Tier</p>
                <p className="text-white">{selectedSub.user.premiumTier}</p>
                <p className="text-zinc-400">Premium Başlangıç</p>
                <p className="text-white">{selectedSub.user.premiumSince ? formatDate(selectedSub.user.premiumSince) : '-'}</p>
              </div>
            </div>

            {/* Subscription Info */}
            <div className="bg-zinc-800/60 rounded-lg p-4 space-y-2">
              <h3 className="text-sm font-semibold text-zinc-300">Abonelik</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p className="text-zinc-400">Plan</p>
                <p className="text-white">{selectedSub.price.product.name}</p>
                <p className="text-zinc-400">Fiyat</p>
                <p className="text-white">
                  {formatCurrency(selectedSub.price.unitAmount, selectedSub.price.currency)} / {selectedSub.price.interval === 'month' ? 'ay' : 'yıl'}
                </p>
                <p className="text-zinc-400">Durum</p>
                <p>
                  <span className={`px-2 py-0.5 rounded-full text-xs text-white ${STATUS_COLORS[selectedSub.status] ?? 'bg-zinc-600'}`}>
                    {STATUS_LABELS[selectedSub.status] ?? selectedSub.status}
                  </span>
                </p>
                <p className="text-zinc-400">Periyot Bitiş</p>
                <p className="text-white">{formatDate(selectedSub.currentPeriodEnd)}</p>
                <p className="text-zinc-400">Stripe ID</p>
                <p className="text-white text-xs font-mono">{selectedSub.stripeId}</p>
                {selectedSub.canceledAt && (
                  <>
                    <p className="text-zinc-400">İptal Tarihi</p>
                    <p className="text-red-400">{formatDate(selectedSub.canceledAt)}</p>
                  </>
                )}
              </div>
            </div>

            {/* Invoices */}
            <div className="bg-zinc-800/60 rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-zinc-300">Ödeme Geçmişi</h3>
              {selectedSub.invoices.length === 0 ? (
                <p className="text-sm text-zinc-500">Fatura bulunamadı</p>
              ) : (
                <div className="space-y-2">
                  {selectedSub.invoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between bg-zinc-900/50 rounded-lg p-3">
                      <div>
                        <p className="text-sm text-white">{formatCurrency(inv.amount, inv.currency)}</p>
                        <p className="text-xs text-zinc-500">{formatDate(inv.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                          inv.status === 'paid' ? 'bg-green-600 text-white' :
                          inv.status === 'void' ? 'bg-zinc-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {INVOICE_STATUS[inv.status] ?? inv.status}
                        </span>
                        {inv.status === 'paid' && (
                          <button
                            onClick={() => { setConfirmAction('refund'); setConfirmInvoiceId(inv.id); }}
                            className="text-xs text-yellow-400 hover:text-yellow-300"
                            title="İade Et"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            {selectedSub.status !== 'CANCELED' && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setConfirmAction('cancel')}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30 text-sm"
                >
                  <Ban className="w-4 h-4" /> İptal Et
                </button>
                <button
                  onClick={() => setConfirmAction('fraud')}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600/20 text-orange-400 rounded-lg hover:bg-orange-600/30 text-sm"
                >
                  <ShieldAlert className="w-4 h-4" /> Fraud İşaretle
                </button>
              </div>
            )}

            {/* Confirm Action */}
            {confirmAction && (
              <div className="bg-zinc-800 border border-zinc-600 rounded-lg p-4 space-y-3">
                <p className="text-sm text-white font-medium">
                  {confirmAction === 'cancel' && 'Aboneliği iptal etmek istediğinize emin misiniz?'}
                  {confirmAction === 'refund' && 'Bu faturayı iade etmek istediğinize emin misiniz?'}
                  {confirmAction === 'fraud' && 'Fraud olarak işaretlemek istediğinize emin misiniz? Kullanıcı hesabı devre dışı bırakılacak.'}
                </p>
                <input
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500"
                  placeholder="Sebep (opsiyonel)"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (confirmAction === 'cancel') cancelMut.mutate({ id: selectedSub.id, reason: actionReason || undefined });
                      if (confirmAction === 'refund' && confirmInvoiceId) refundMut.mutate({ invoiceId: confirmInvoiceId, reason: actionReason || undefined });
                      if (confirmAction === 'fraud') fraudMut.mutate({ id: selectedSub.id, reason: actionReason || undefined });
                    }}
                    disabled={cancelMut.isPending || refundMut.isPending || fraudMut.isPending}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    {(cancelMut.isPending || refundMut.isPending || fraudMut.isPending) ? 'İşleniyor...' : 'Onayla'}
                  </button>
                  <button
                    onClick={() => { setConfirmAction(null); setConfirmInvoiceId(null); setActionReason(''); }}
                    className="px-4 py-2 bg-zinc-700 text-zinc-300 text-sm rounded-lg hover:bg-zinc-600"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: string | number; color: string;
}) {
  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 flex items-start gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{typeof value === 'number' ? value.toLocaleString('tr-TR') : value}</p>
        <p className="text-sm text-zinc-400">{label}</p>
      </div>
    </div>
  );
}
