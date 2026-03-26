'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Clock, CheckCircle2, XCircle, ArrowLeftCircle,
  Filter, ChevronLeft, ChevronRight, Loader2, RefreshCw, Eye, X,
  User, Server, Sparkles, Building2, BadgeCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminService } from '@/services/admin.service';

/* ── Config ──────────────────────────────────────────────────────── */

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  PENDING:   { label: 'Bekliyor',      color: 'text-yellow-400', bg: 'bg-yellow-500/15', icon: Clock },
  APPROVED:  { label: 'Onaylandı',     color: 'text-green-400',  bg: 'bg-green-500/15',  icon: CheckCircle2 },
  DENIED:    { label: 'Reddedildi',    color: 'text-red-400',    bg: 'bg-red-500/15',    icon: XCircle },
  WITHDRAWN: { label: 'Geri Çekildi',  color: 'text-zinc-400',   bg: 'bg-zinc-500/15',   icon: ArrowLeftCircle },
};

const TYPE_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  USER:     { label: 'Kullanıcı',       color: 'text-blue-400',   icon: User },
  SERVER:   { label: 'Sunucu',          color: 'text-emerald-400', icon: Server },
  CREATOR:  { label: 'İçerik Üretici',  color: 'text-purple-400', icon: Sparkles },
  OFFICIAL: { label: 'Resmi Kurum',     color: 'text-amber-400',  icon: Building2 },
};

interface VerificationRequest {
  id: string;
  userId: string;
  serverId: string | null;
  type: string;
  status: string;
  reason: string;
  evidence: string | null;
  reviewedAt: string | null;
  reviewedById: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; username: string; tag: string; avatarKey?: string | null };
  reviewer: { id: string; username: string; tag: string } | null;
  server: { id: string; name: string; iconKey?: string | null } | null;
}

interface Stats { total: number; pending: number; approved: number; denied: number; withdrawn: number }

const fmt = (d: string) =>
  new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="text-zinc-500 shrink-0 w-28">{label}:</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  );
}

/* ── Component ──────────────────────────────────────────────────── */

export default function AdminVerificationRequests() {
  const qc = useQueryClient();

  const [filters, setFilters] = useState({ status: 'all', type: 'all' });
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<VerificationRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  // Queries
  const { data: statsData } = useQuery<Stats>({
    queryKey: ['verification-stats'],
    queryFn: () => adminService.getVerificationStats(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['verification-requests', page, filters],
    queryFn: () => adminService.getVerificationRequests({
      page, limit: 15,
      status: filters.status !== 'all' ? filters.status : undefined,
      type: filters.type !== 'all' ? filters.type : undefined,
    }),
  });

  const requests: VerificationRequest[] = data?.requests ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  // Review mutation
  const reviewMut = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: 'APPROVED' | 'DENIED'; notes?: string }) =>
      adminService.reviewVerificationRequest(id, status, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['verification-requests'] });
      qc.invalidateQueries({ queryKey: ['verification-stats'] });
      setDetail(null);
      setReviewNotes('');
    },
  });

  /* ── Stats Cards ──────────────────────────────────────────────── */
  const statCards = [
    { label: 'Toplam', value: statsData?.total ?? 0, color: 'bg-zinc-500/15 text-zinc-300' },
    { label: 'Bekliyor', value: statsData?.pending ?? 0, color: 'bg-yellow-500/15 text-yellow-400' },
    { label: 'Onaylandı', value: statsData?.approved ?? 0, color: 'bg-green-500/15 text-green-400' },
    { label: 'Reddedildi', value: statsData?.denied ?? 0, color: 'bg-red-500/15 text-red-400' },
    { label: 'Geri Çekildi', value: statsData?.withdrawn ?? 0, color: 'bg-zinc-500/15 text-zinc-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <BadgeCheck className="w-6 h-6 text-blue-400" />
        <h2 className="text-xl font-bold text-zinc-100">Doğrulama Başvuruları</h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {statCards.map((c) => (
          <div key={c.label} className={cn('rounded-xl p-3 flex flex-col items-center gap-1', c.color)}>
            <span className="text-lg font-bold">{c.value}</span>
            <span className="text-xs opacity-70">{c.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Filter className="w-4 h-4" /> Filtrele:
        </div>
        <select
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-300"
          value={filters.status}
          onChange={(e) => { setFilters((f) => ({ ...f, status: e.target.value })); setPage(1); }}
        >
          <option value="all">Tüm Durumlar</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-300"
          value={filters.type}
          onChange={(e) => { setFilters((f) => ({ ...f, type: e.target.value })); setPage(1); }}
        >
          <option value="all">Tüm Türler</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <button onClick={() => refetch()} className="ml-auto text-zinc-400 hover:text-zinc-200">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* ── Requests Table ──────────────────────────────────────────── */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50 text-zinc-400 text-xs uppercase">
                <th className="px-4 py-3 text-left">Durum</th>
                <th className="px-4 py-3 text-left">Tür</th>
                <th className="px-4 py-3 text-left">Başvuran</th>
                <th className="px-4 py-3 text-left">Sunucu</th>
                <th className="px-4 py-3 text-left">Sebep</th>
                <th className="px-4 py-3 text-left">Tarih</th>
                <th className="px-4 py-3 text-left">İnceleyen</th>
                <th className="px-4 py-3 text-left">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="py-12 text-center text-zinc-500">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" /> Yükleniyor…
                </td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-zinc-500">Başvuru bulunamadı</td></tr>
              ) : requests.map((r) => {
                const sCfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG.PENDING;
                const SIcon = sCfg.icon;
                const tCfg = TYPE_CONFIG[r.type] ?? TYPE_CONFIG.USER;
                const TIcon = tCfg.icon;
                return (
                  <tr key={r.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors">
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium', sCfg.color, sCfg.bg)}>
                        <SIcon className="w-3 h-3" /> {sCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium', tCfg.color)}>
                        <TIcon className="w-3 h-3" /> {tCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-200 font-medium">
                      {r.user.username}<span className="text-zinc-500">#{r.user.tag}</span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {r.server ? r.server.name : '—'}
                    </td>
                    <td className="px-4 py-3 text-zinc-300 max-w-[180px] truncate" title={r.reason}>{r.reason}</td>
                    <td className="px-4 py-3 text-zinc-500 whitespace-nowrap">{fmt(r.createdAt)}</td>
                    <td className="px-4 py-3 text-zinc-400">
                      {r.reviewer ? `${r.reviewer.username}#${r.reviewer.tag}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { setDetail(r); setReviewNotes(''); }}
                        className="text-brand-400 hover:text-brand-300 text-xs flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Detay
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-700/50 text-sm text-zinc-400">
            <span>Toplam {pagination.total} sonuç</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="disabled:opacity-30">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>{page} / {pagination.totalPages}</span>
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="disabled:opacity-30">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Detail / Review Modal ──────────────────────────────────── */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setDetail(null)}>
          <div className="bg-zinc-800 rounded-xl w-full max-w-xl border border-zinc-700 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-700/50">
              <h3 className="text-base font-semibold text-zinc-100">Başvuru Detayı</h3>
              <button onClick={() => setDetail(null)} className="text-zinc-500 hover:text-zinc-200"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Status + Type */}
              <div className="flex items-center gap-2 flex-wrap">
                {(() => { const c = STATUS_CONFIG[detail.status] ?? STATUS_CONFIG.PENDING; return (
                  <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium', c.color, c.bg)}>
                    <c.icon className="w-4 h-4" /> {c.label}
                  </span>
                ); })()}
                {(() => { const t = TYPE_CONFIG[detail.type] ?? TYPE_CONFIG.USER; return (
                  <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium bg-zinc-700/50', t.color)}>
                    <t.icon className="w-4 h-4" /> {t.label}
                  </span>
                ); })()}
              </div>

              {/* Request Info */}
              <div className="space-y-2.5 text-sm">
                <DetailRow label="Başvuran" value={`${detail.user.username}#${detail.user.tag}`} />
                {detail.server && <DetailRow label="Sunucu" value={detail.server.name} />}
                <DetailRow label="Sebep" value={detail.reason} />
                {detail.evidence && <DetailRow label="Kanıt" value={detail.evidence} />}
                <DetailRow label="Başvuru Tarihi" value={fmt(detail.createdAt)} />
              </div>

              {/* Review result if already reviewed */}
              {detail.reviewedAt && (
                <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-700/30">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">İnceleme Sonucu</p>
                  <div className="space-y-1.5 text-sm">
                    {detail.reviewer && <DetailRow label="İnceleyen" value={`${detail.reviewer.username}#${detail.reviewer.tag}`} />}
                    <DetailRow label="Tarih" value={fmt(detail.reviewedAt)} />
                    {detail.reviewNotes && <DetailRow label="Not" value={detail.reviewNotes} />}
                  </div>
                </div>
              )}

              {/* Review form (only for PENDING) */}
              {detail.status === 'PENDING' && (
                <div className="border-t border-zinc-700/50 pt-4 space-y-3">
                  <p className="text-sm font-medium text-zinc-200">İnceleme</p>
                  <textarea
                    className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    rows={3}
                    placeholder="İnceleme notları (isteğe bağlı)"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => reviewMut.mutate({ id: detail.id, status: 'APPROVED', notes: reviewNotes })}
                      disabled={reviewMut.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Onayla
                    </button>
                    <button
                      onClick={() => reviewMut.mutate({ id: detail.id, status: 'DENIED', notes: reviewNotes })}
                      disabled={reviewMut.isPending}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50 transition-colors"
                    >
                      <XCircle className="w-4 h-4" /> Reddet
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
