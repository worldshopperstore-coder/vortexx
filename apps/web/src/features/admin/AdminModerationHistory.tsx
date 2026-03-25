'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle, VolumeX, Timer, Ban, ShieldOff, ShieldCheck,
  Search, Filter, Calendar, ChevronLeft, ChevronRight,
  Loader2, RefreshCw, Undo2, Eye, Clock, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminService } from '@/services/admin.service';

type ActionType = 'WARN' | 'MUTE' | 'TIMEOUT' | 'SUSPEND' | 'BAN';

const TYPE_CONFIG: Record<ActionType, { label: string; color: string; bg: string; icon: any }> = {
  WARN:    { label: 'Uyarı',       color: 'text-yellow-400', bg: 'bg-yellow-500/15', icon: AlertTriangle },
  MUTE:    { label: 'Sustur',      color: 'text-orange-400', bg: 'bg-orange-500/15', icon: VolumeX },
  TIMEOUT: { label: 'Zaman Aşımı', color: 'text-blue-400',   bg: 'bg-blue-500/15',   icon: Timer },
  SUSPEND: { label: 'Askıya Al',   color: 'text-purple-400', bg: 'bg-purple-500/15', icon: ShieldOff },
  BAN:     { label: 'Yasakla',     color: 'text-red-400',    bg: 'bg-red-500/15',    icon: Ban },
};

interface ModerationAction {
  id: string;
  targetId: string;
  actorId: string;
  type: ActionType;
  reason: string;
  duration: number | null;
  expiresAt: string | null;
  isActive: boolean;
  revokedAt: string | null;
  revokedById: string | null;
  revokeReason: string | null;
  reportId: string | null;
  notes: string | null;
  createdAt: string;
  target: { id: string; username: string; tag: string; avatarKey?: string | null; role?: string; isDisabled?: boolean };
  actor: { id: string; username: string; tag: string; avatarKey?: string | null; role?: string };
}

/* ── Helpers ──────────────────────────────────────────────────────── */

const fmt = (d: string) =>
  new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const fmtDuration = (mins: number | null) => {
  if (!mins) return 'Kalıcı';
  if (mins < 60) return `${mins} dk`;
  if (mins < 1440) return `${Math.round(mins / 60)} saat`;
  return `${Math.round(mins / 1440)} gün`;
};

const relativeTime = (d: string) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Az önce';
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} gün önce`;
  return fmt(d);
};

/* ── Component ──────────────────────────────────────────────────── */

export default function AdminModerationHistory() {
  const qc = useQueryClient();

  // Filters
  const [filters, setFilters] = useState({
    type: 'all',
    isActive: 'all',
    search: '',
    dateFrom: '',
    dateTo: '',
  });
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<ModerationAction | null>(null);

  // Revoke
  const [revokeTarget, setRevokeTarget] = useState<ModerationAction | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  // Query
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['mod-history', page, filters],
    queryFn: () =>
      adminService.getModerationActions({
        page,
        limit: 20,
        type: filters.type !== 'all' ? filters.type : undefined,
        isActive: filters.isActive !== 'all' ? filters.isActive : undefined,
        search: filters.search || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
        sortOrder: 'desc',
      }),
  });

  const actions: ModerationAction[] = data?.actions ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  // Revoke mutation
  const revokeMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.revokeModerationAction(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mod-history'] });
      setRevokeTarget(null);
      setRevokeReason('');
      setDetail(null);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Moderasyon Geçmişi</h2>
          <p className="text-sm text-zinc-500">Tüm moderasyon aksiyonlarının kronolojik kayıtları</p>
        </div>
        <button onClick={() => refetch()} className="text-zinc-400 hover:text-zinc-200 p-2">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* ── Filters ────────────────────────────────────────────────── */}
      <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
        <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-zinc-400 mb-1 block">Arama</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                placeholder="Sebep veya notlarda ara…"
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
              />
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Tip</label>
            <select
              className="bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none"
              value={filters.type}
              onChange={(e) => { setFilters((p) => ({ ...p, type: e.target.value })); setPage(1); }}
            >
              <option value="all">Tümü</option>
              {Object.entries(TYPE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Durum</label>
            <select
              className="bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none"
              value={filters.isActive}
              onChange={(e) => { setFilters((p) => ({ ...p, isActive: e.target.value })); setPage(1); }}
            >
              <option value="all">Tümü</option>
              <option value="true">Aktif</option>
              <option value="false">İptal Edilmiş</option>
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Başlangıç</label>
            <input
              type="date"
              className="bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none"
              value={filters.dateFrom}
              onChange={(e) => { setFilters((p) => ({ ...p, dateFrom: e.target.value })); setPage(1); }}
            />
          </div>

          {/* Date To */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Bitiş</label>
            <input
              type="date"
              className="bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none"
              value={filters.dateTo}
              onChange={(e) => { setFilters((p) => ({ ...p, dateTo: e.target.value })); setPage(1); }}
            />
          </div>

          <button type="submit" className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm rounded-lg font-medium transition-colors">
            Ara
          </button>
        </form>
      </div>

      {/* ── Timeline ───────────────────────────────────────────────── */}
      <div className="relative">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-zinc-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Yükleniyor…
          </div>
        ) : actions.length === 0 ? (
          <div className="text-center py-16 text-zinc-500">Kayıt bulunamadı</div>
        ) : (
          <div className="space-y-0">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-zinc-700/50" />

            {actions.map((a, idx) => {
              const cfg = TYPE_CONFIG[a.type];
              const Icon = cfg.icon;
              const isExpired = a.expiresAt && new Date(a.expiresAt) < new Date() && a.isActive;

              return (
                <div key={a.id} className="relative pl-14 pb-6 group">
                  {/* Timeline dot */}
                  <div className={cn(
                    'absolute left-4 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                    a.isActive
                      ? `${cfg.bg} border-current ${cfg.color}`
                      : 'bg-zinc-700/50 border-zinc-600 text-zinc-500',
                  )}>
                    <Icon className="w-2.5 h-2.5" />
                  </div>

                  {/* Card */}
                  <div className={cn(
                    'bg-zinc-800/50 border rounded-xl p-4 transition-colors cursor-pointer hover:bg-zinc-800/80',
                    a.isActive ? 'border-zinc-700/50' : 'border-zinc-700/30 opacity-70',
                  )} onClick={() => setDetail(a)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {/* Type badge + timestamp */}
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', cfg.color, cfg.bg)}>
                            <Icon className="w-3 h-3" /> {cfg.label}
                          </span>
                          {a.isActive ? (
                            <span className="text-green-400 bg-green-500/15 px-2 py-0.5 rounded-full text-xs font-medium">Aktif</span>
                          ) : (
                            <span className="text-zinc-500 bg-zinc-500/15 px-2 py-0.5 rounded-full text-xs font-medium">İptal</span>
                          )}
                          {isExpired && (
                            <span className="text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full text-xs font-medium">Süresi Dolmuş</span>
                          )}
                          <span className="text-xs text-zinc-500 ml-auto">{relativeTime(a.createdAt)}</span>
                        </div>

                        {/* Target & Actor */}
                        <p className="text-sm text-zinc-200 mb-1">
                          <span className="font-medium text-zinc-100">{a.target.username}</span>
                          <span className="text-zinc-500">#{a.target.tag}</span>
                          <span className="text-zinc-500 mx-1.5">←</span>
                          <span className="text-zinc-400">{a.actor.username}</span>
                          <span className="text-zinc-600">#{a.actor.tag}</span>
                        </p>

                        {/* Reason */}
                        <p className="text-sm text-zinc-400 line-clamp-1">{a.reason}</p>

                        {/* Duration */}
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {fmtDuration(a.duration)}
                          </span>
                          <span>{fmt(a.createdAt)}</span>
                          {a.revokedAt && (
                            <span className="text-amber-500">İptal: {fmt(a.revokedAt)}</span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); setDetail(a); }}
                          className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded-lg hover:bg-zinc-700/50"
                          title="Detay"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {a.isActive && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setRevokeTarget(a); setRevokeReason(''); }}
                            className="p-1.5 text-red-500 hover:text-red-400 rounded-lg hover:bg-red-500/10"
                            title="İptal Et"
                          >
                            <Undo2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Pagination ─────────────────────────────────────────────── */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-zinc-400">
          <span>Toplam {pagination.total} kayıt</span>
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

      {/* ── Detail Modal ───────────────────────────────────────────── */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setDetail(null)}>
          <div className="bg-zinc-800 rounded-xl w-full max-w-lg border border-zinc-700 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-700/50">
              <h3 className="text-base font-semibold text-zinc-100">Aksiyon Detayı</h3>
              <button onClick={() => setDetail(null)} className="text-zinc-500 hover:text-zinc-200"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 space-y-4">
              {/* Type + Status */}
              <div className="flex items-center gap-2">
                {(() => { const c = TYPE_CONFIG[detail.type]; return (
                  <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium', c.color, c.bg)}>
                    <c.icon className="w-4 h-4" /> {c.label}
                  </span>
                ); })()}
                {detail.isActive ? (
                  <span className="text-green-400 bg-green-500/15 px-2 py-0.5 rounded-full text-xs font-medium">Aktif</span>
                ) : (
                  <span className="text-zinc-500 bg-zinc-500/15 px-2 py-0.5 rounded-full text-xs font-medium">İptal Edilmiş</span>
                )}
              </div>

              {/* Info rows */}
              <div className="space-y-2.5 text-sm">
                <DetailRow label="Hedef" value={`${detail.target.username}#${detail.target.tag}`} />
                <DetailRow label="Uygulayan" value={`${detail.actor.username}#${detail.actor.tag}`} />
                <DetailRow label="Sebep" value={detail.reason} />
                <DetailRow label="Süre" value={fmtDuration(detail.duration)} />
                <DetailRow label="Oluşturulma" value={fmt(detail.createdAt)} />
                {detail.expiresAt && <DetailRow label="Bitiş" value={fmt(detail.expiresAt)} />}
                {detail.notes && <DetailRow label="Notlar" value={detail.notes} />}
                {detail.revokedAt && (
                  <>
                    <DetailRow label="İptal Tarihi" value={fmt(detail.revokedAt)} />
                    {detail.revokeReason && <DetailRow label="İptal Sebebi" value={detail.revokeReason} />}
                  </>
                )}
              </div>

              {/* Actions */}
              {detail.isActive && (
                <div className="pt-2 border-t border-zinc-700/50">
                  <button
                    onClick={() => { setRevokeTarget(detail); setRevokeReason(''); }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Undo2 className="w-4 h-4" /> Aksiyonu İptal Et
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Revoke Modal ───────────────────────────────────────────── */}
      {revokeTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60" onClick={() => setRevokeTarget(null)}>
          <div className="bg-zinc-800 rounded-xl p-6 w-full max-w-md border border-zinc-700" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-100 mb-1">Aksiyonu İptal Et</h3>
            <p className="text-sm text-zinc-400 mb-4">
              <span className="text-zinc-200 font-medium">{revokeTarget.target.username}</span> kullanıcısına uygulanan{' '}
              <span className={cn('font-medium', TYPE_CONFIG[revokeTarget.type].color)}>
                {TYPE_CONFIG[revokeTarget.type].label}
              </span>{' '}aksiyonunu iptal ediyorsunuz.
            </p>
            <textarea
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500 mb-4"
              rows={3}
              placeholder="İptal sebebi"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setRevokeTarget(null)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200">Vazgeç</button>
              <button
                onClick={() => revokeMut.mutate({ id: revokeTarget.id, reason: revokeReason })}
                disabled={revokeMut.isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                {revokeMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                İptal Et
              </button>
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
