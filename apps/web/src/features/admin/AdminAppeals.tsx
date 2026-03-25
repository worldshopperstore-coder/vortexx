'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Clock, CheckCircle2, XCircle, ArrowLeftCircle,
  AlertTriangle, VolumeX, Timer, Ban, ShieldOff,
  Filter, ChevronLeft, ChevronRight, Loader2, RefreshCw, Eye, X,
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

const MOD_TYPE_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  WARN:    { label: 'Uyarı',       color: 'text-yellow-400', icon: AlertTriangle },
  MUTE:    { label: 'Sustur',      color: 'text-orange-400', icon: VolumeX },
  TIMEOUT: { label: 'Zaman Aşımı', color: 'text-blue-400',   icon: Timer },
  SUSPEND: { label: 'Askıya Al',   color: 'text-purple-400', icon: ShieldOff },
  BAN:     { label: 'Yasakla',     color: 'text-red-400',    icon: Ban },
};

interface Appeal {
  id: string;
  userId: string;
  moderationActionId: string;
  status: string;
  reason: string;
  userStatement: string | null;
  reviewedAt: string | null;
  reviewedById: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; username: string; tag: string; avatarKey?: string | null };
  reviewer: { id: string; username: string; tag: string } | null;
  moderationAction: {
    id: string; type: string; reason: string; duration: number | null;
    isActive: boolean; createdAt: string; notes?: string;
    actor?: { id: string; username: string; tag: string };
  };
}

interface Stats { total: number; pending: number; approved: number; denied: number; withdrawn: number; }

const fmt = (d: string) =>
  new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const fmtDuration = (mins: number | null) => {
  if (!mins) return 'Kalıcı';
  if (mins < 60) return `${mins} dk`;
  if (mins < 1440) return `${Math.round(mins / 60)} saat`;
  return `${Math.round(mins / 1440)} gün`;
};

/* ── Component ──────────────────────────────────────────────────── */

export default function AdminAppeals() {
  const qc = useQueryClient();

  const [filters, setFilters] = useState({ status: 'all' });
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Appeal | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  // Queries
  const { data: statsData } = useQuery<Stats>({
    queryKey: ['appeal-stats'],
    queryFn: () => adminService.getAppealStats(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['appeals', page, filters],
    queryFn: () => adminService.getAppeals({
      page, limit: 15,
      status: filters.status !== 'all' ? filters.status : undefined,
    }),
  });

  const appeals: Appeal[] = data?.appeals ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  // Review mutation
  const reviewMut = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: 'APPROVED' | 'DENIED'; notes?: string }) =>
      adminService.reviewAppeal(id, status, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appeals'] });
      qc.invalidateQueries({ queryKey: ['appeal-stats'] });
      qc.invalidateQueries({ queryKey: ['mod-actions'] });
      qc.invalidateQueries({ queryKey: ['mod-stats'] });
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
          onChange={(e) => { setFilters({ status: e.target.value }); setPage(1); }}
        >
          <option value="all">Tümü</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <button onClick={() => refetch()} className="ml-auto text-zinc-400 hover:text-zinc-200">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* ── Appeals Table ──────────────────────────────────────────── */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50 text-zinc-400 text-xs uppercase">
                <th className="px-4 py-3 text-left">Durum</th>
                <th className="px-4 py-3 text-left">Kullanıcı</th>
                <th className="px-4 py-3 text-left">Aksiyon</th>
                <th className="px-4 py-3 text-left">İtiraz Sebebi</th>
                <th className="px-4 py-3 text-left">Tarih</th>
                <th className="px-4 py-3 text-left">İnceleyen</th>
                <th className="px-4 py-3 text-left">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="py-12 text-center text-zinc-500">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" /> Yükleniyor…
                </td></tr>
              ) : appeals.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-zinc-500">İtiraz bulunamadı</td></tr>
              ) : appeals.map((a) => {
                const sCfg = STATUS_CONFIG[a.status] ?? STATUS_CONFIG.PENDING;
                const SIcon = sCfg.icon;
                const mCfg = MOD_TYPE_CONFIG[a.moderationAction.type] ?? MOD_TYPE_CONFIG.WARN;
                const MIcon = mCfg.icon;
                return (
                  <tr key={a.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors">
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium', sCfg.color, sCfg.bg)}>
                        <SIcon className="w-3 h-3" /> {sCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-200 font-medium">
                      {a.user.username}<span className="text-zinc-500">#{a.user.tag}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium', mCfg.color)}>
                        <MIcon className="w-3 h-3" /> {mCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300 max-w-[200px] truncate" title={a.reason}>{a.reason}</td>
                    <td className="px-4 py-3 text-zinc-500 whitespace-nowrap">{fmt(a.createdAt)}</td>
                    <td className="px-4 py-3 text-zinc-400">
                      {a.reviewer ? `${a.reviewer.username}#${a.reviewer.tag}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => { setDetail(a); setReviewNotes(''); }}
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
              <h3 className="text-base font-semibold text-zinc-100">İtiraz Detayı</h3>
              <button onClick={() => setDetail(null)} className="text-zinc-500 hover:text-zinc-200"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Status */}
              <div className="flex items-center gap-2">
                {(() => { const c = STATUS_CONFIG[detail.status] ?? STATUS_CONFIG.PENDING; return (
                  <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium', c.color, c.bg)}>
                    <c.icon className="w-4 h-4" /> {c.label}
                  </span>
                ); })()}
              </div>

              {/* Appeal Info */}
              <div className="space-y-2.5 text-sm">
                <DetailRow label="Kullanıcı" value={`${detail.user.username}#${detail.user.tag}`} />
                <DetailRow label="İtiraz Sebebi" value={detail.reason} />
                {detail.userStatement && <DetailRow label="Açıklama" value={detail.userStatement} />}
                <DetailRow label="İtiraz Tarihi" value={fmt(detail.createdAt)} />
              </div>

              {/* Linked Action */}
              <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-700/30">
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">İlişkili Moderasyon Aksiyonu</p>
                <div className="space-y-1.5 text-sm">
                  {(() => {
                    const m = detail.moderationAction;
                    const mc = MOD_TYPE_CONFIG[m.type] ?? MOD_TYPE_CONFIG.WARN;
                    return (
                      <>
                        <div className="flex items-center gap-2">
                          <span className={cn('inline-flex items-center gap-1 text-xs font-medium', mc.color)}>
                            <mc.icon className="w-3 h-3" /> {mc.label}
                          </span>
                          {m.isActive ? (
                            <span className="text-green-400 text-xs">Aktif</span>
                          ) : (
                            <span className="text-zinc-500 text-xs">İptal</span>
                          )}
                        </div>
                        <DetailRow label="Sebep" value={m.reason} />
                        <DetailRow label="Süre" value={fmtDuration(m.duration)} />
                        <DetailRow label="Tarih" value={fmt(m.createdAt)} />
                        {m.actor && <DetailRow label="Uygulayan" value={`${m.actor.username}#${m.actor.tag}`} />}
                      </>
                    );
                  })()}
                </div>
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
                  <div className="flex gap-3">
                    <button
                      onClick={() => reviewMut.mutate({ id: detail.id, status: 'APPROVED', notes: reviewNotes })}
                      disabled={reviewMut.isPending}
                      className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                    >
                      {reviewMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                      <CheckCircle2 className="w-4 h-4" /> Onayla
                    </button>
                    <button
                      onClick={() => reviewMut.mutate({ id: detail.id, status: 'DENIED', notes: reviewNotes })}
                      disabled={reviewMut.isPending}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                    >
                      {reviewMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                      <XCircle className="w-4 h-4" /> Reddet
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Onaylanırsa ilişkili moderasyon aksiyonu otomatik olarak iptal edilecektir.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-zinc-500 w-28 shrink-0">{label}</span>
      <span className="text-zinc-200 break-words">{value}</span>
    </div>
  );
}
