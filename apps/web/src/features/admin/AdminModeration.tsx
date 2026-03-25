'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle, ShieldAlert, ShieldOff, ShieldBan, ShieldCheck,
  VolumeX, Timer, Ban, Eye, Undo2, Loader2, RefreshCw, Search,
  Filter, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminService } from '@/services/admin.service';

type ActionType = 'WARN' | 'MUTE' | 'TIMEOUT' | 'SUSPEND' | 'BAN';

const TYPE_CONFIG: Record<ActionType, { label: string; color: string; icon: any }> = {
  WARN:    { label: 'Uyarı',       color: 'text-yellow-400 bg-yellow-500/15', icon: AlertTriangle },
  MUTE:    { label: 'Sustur',      color: 'text-orange-400 bg-orange-500/15', icon: VolumeX },
  TIMEOUT: { label: 'Zaman Aşımı', color: 'text-blue-400 bg-blue-500/15',    icon: Timer },
  SUSPEND: { label: 'Askıya Al',   color: 'text-purple-400 bg-purple-500/15', icon: ShieldOff },
  BAN:     { label: 'Yasakla',     color: 'text-red-400 bg-red-500/15',       icon: Ban },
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
  notes: string | null;
  createdAt: string;
  target: { id: string; username: string; tag: string; avatarKey?: string | null };
  actor: { id: string; username: string; tag: string; avatarKey?: string | null };
}

interface Stats {
  totalActions: number; activeActions: number;
  warns: number; mutes: number; timeouts: number; suspends: number; bans: number;
}

/* ── Component ──────────────────────────────────────────────────────── */

export default function AdminModeration() {
  const qc = useQueryClient();

  // ── New action form state ──
  const [form, setForm] = useState({ targetId: '', type: 'WARN' as ActionType, reason: '', duration: '', notes: '' });
  const [formError, setFormError] = useState('');

  // ── List filters ──
  const [filters, setFilters] = useState({ type: 'all', isActive: 'all' });
  const [page, setPage] = useState(1);

  // ── Revoke modal ──
  const [revokeTarget, setRevokeTarget] = useState<ModerationAction | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  // ── Queries ──
  const { data: statsData } = useQuery<Stats>({
    queryKey: ['mod-stats'],
    queryFn: () => adminService.getModerationStats(),
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['mod-actions', page, filters],
    queryFn: () => adminService.getModerationActions({
      page, limit: 15,
      type: filters.type !== 'all' ? filters.type : undefined,
      isActive: filters.isActive !== 'all' ? filters.isActive : undefined,
    }),
  });

  const actions: ModerationAction[] = data?.actions ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  // ── Mutations ──
  const createMut = useMutation({
    mutationFn: (d: Parameters<typeof adminService.createModerationAction>[0]) =>
      adminService.createModerationAction(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mod-actions'] });
      qc.invalidateQueries({ queryKey: ['mod-stats'] });
      setForm({ targetId: '', type: 'WARN', reason: '', duration: '', notes: '' });
      setFormError('');
    },
    onError: (e: any) => setFormError(e?.response?.data?.message ?? 'Bir hata oluştu'),
  });

  const revokeMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminService.revokeModerationAction(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mod-actions'] });
      qc.invalidateQueries({ queryKey: ['mod-stats'] });
      setRevokeTarget(null);
      setRevokeReason('');
    },
  });

  const handleCreate = () => {
    if (!form.targetId.trim()) return setFormError('Kullanıcı ID gerekli');
    if (!form.reason.trim()) return setFormError('Sebep zorunlu');
    createMut.mutate({
      targetId: form.targetId.trim(),
      type: form.type,
      reason: form.reason.trim(),
      duration: form.duration ? parseInt(form.duration, 10) : undefined,
      notes: form.notes || undefined,
    });
  };

  const fmt = (d: string) => new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const fmtDuration = (mins: number | null) => {
    if (!mins) return 'Kalıcı';
    if (mins < 60) return `${mins} dk`;
    if (mins < 1440) return `${Math.round(mins / 60)} saat`;
    return `${Math.round(mins / 1440)} gün`;
  };

  /* ── Stats Cards ──────────────────────────────────────────────────── */
  const statCards = [
    { label: 'Toplam', value: statsData?.totalActions ?? 0, color: 'bg-zinc-500/15 text-zinc-300', icon: ShieldAlert },
    { label: 'Aktif', value: statsData?.activeActions ?? 0, color: 'bg-blue-500/15 text-blue-400', icon: ShieldCheck },
    { label: 'Uyarı', value: statsData?.warns ?? 0, color: 'bg-yellow-500/15 text-yellow-400', icon: AlertTriangle },
    { label: 'Sustur', value: statsData?.mutes ?? 0, color: 'bg-orange-500/15 text-orange-400', icon: VolumeX },
    { label: 'Timeout', value: statsData?.timeouts ?? 0, color: 'bg-blue-500/15 text-blue-400', icon: Timer },
    { label: 'Askıya', value: statsData?.suspends ?? 0, color: 'bg-purple-500/15 text-purple-400', icon: ShieldOff },
    { label: 'Yasaklı', value: statsData?.bans ?? 0, color: 'bg-red-500/15 text-red-400', icon: Ban },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {statCards.map((c) => (
          <div key={c.label} className={cn('rounded-xl p-3 flex flex-col items-center gap-1', c.color)}>
            <c.icon className="w-5 h-5" />
            <span className="text-lg font-bold">{c.value}</span>
            <span className="text-xs opacity-70">{c.label}</span>
          </div>
        ))}
      </div>

      {/* ── New Action Form ────────────────────────────────────────────── */}
      <div className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700/50">
        <h3 className="text-sm font-semibold text-zinc-200 mb-4">Yeni Moderasyon Aksiyonu</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          {/* Target ID */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Kullanıcı ID</label>
            <input
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="Kullanıcı UUID"
              value={form.targetId}
              onChange={(e) => setForm((p) => ({ ...p, targetId: e.target.value }))}
            />
          </div>

          {/* Type */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Aksiyon Tipi</label>
            <select
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as ActionType }))}
            >
              {Object.entries(TYPE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Süre (dakika, boş = kalıcı)</label>
            <input
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="ör: 60"
              type="number"
              min={0}
              value={form.duration}
              onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
            />
          </div>

          {/* Reason */}
          <div>
            <label className="text-xs text-zinc-400 mb-1 block">Sebep</label>
            <input
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="Kısa açıklama"
              value={form.reason}
              onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
            />
          </div>
        </div>

        {/* Notes (full width) */}
        <textarea
          className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500 mb-3"
          rows={2}
          placeholder="Ek notlar (isteğe bağlı)"
          value={form.notes}
          onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
        />

        {formError && <p className="text-red-400 text-xs mb-2">{formError}</p>}

        <button
          onClick={handleCreate}
          disabled={createMut.isPending}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {createMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Uygula
        </button>
      </div>

      {/* ── Filters ────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Filter className="w-4 h-4" /> Filtrele:
        </div>
        <select
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-300"
          value={filters.type}
          onChange={(e) => { setFilters((p) => ({ ...p, type: e.target.value })); setPage(1); }}
        >
          <option value="all">Tüm Tipler</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-300"
          value={filters.isActive}
          onChange={(e) => { setFilters((p) => ({ ...p, isActive: e.target.value })); setPage(1); }}
        >
          <option value="all">Tümü</option>
          <option value="true">Aktif</option>
          <option value="false">İptal Edilmiş</option>
        </select>
        <button onClick={() => refetch()} className="ml-auto text-zinc-400 hover:text-zinc-200">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* ── Actions Table ──────────────────────────────────────────────── */}
      <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50 text-zinc-400 text-xs uppercase">
                <th className="px-4 py-3 text-left">Tip</th>
                <th className="px-4 py-3 text-left">Hedef</th>
                <th className="px-4 py-3 text-left">Uygulayan</th>
                <th className="px-4 py-3 text-left">Sebep</th>
                <th className="px-4 py-3 text-left">Süre</th>
                <th className="px-4 py-3 text-left">Tarih</th>
                <th className="px-4 py-3 text-left">Durum</th>
                <th className="px-4 py-3 text-left">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" /> Yükleniyor…
                  </td>
                </tr>
              ) : actions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">Aksiyon bulunamadı</td>
                </tr>
              ) : actions.map((a) => {
                const cfg = TYPE_CONFIG[a.type];
                const Icon = cfg.icon;
                return (
                  <tr key={a.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors">
                    {/* Type */}
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium', cfg.color)}>
                        <Icon className="w-3 h-3" /> {cfg.label}
                      </span>
                    </td>
                    {/* Target */}
                    <td className="px-4 py-3 text-zinc-200 font-medium">
                      {a.target.username}<span className="text-zinc-500">#{a.target.tag}</span>
                    </td>
                    {/* Actor */}
                    <td className="px-4 py-3 text-zinc-400">
                      {a.actor.username}<span className="text-zinc-600">#{a.actor.tag}</span>
                    </td>
                    {/* Reason */}
                    <td className="px-4 py-3 text-zinc-300 max-w-[200px] truncate" title={a.reason}>{a.reason}</td>
                    {/* Duration */}
                    <td className="px-4 py-3 text-zinc-400">{fmtDuration(a.duration)}</td>
                    {/* Date */}
                    <td className="px-4 py-3 text-zinc-500 whitespace-nowrap">{fmt(a.createdAt)}</td>
                    {/* Status */}
                    <td className="px-4 py-3">
                      {a.isActive ? (
                        <span className="text-green-400 bg-green-500/15 px-2 py-0.5 rounded-full text-xs font-medium">Aktif</span>
                      ) : (
                        <span className="text-zinc-500 bg-zinc-500/15 px-2 py-0.5 rounded-full text-xs font-medium">İptal</span>
                      )}
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-3">
                      {a.isActive && (
                        <button
                          onClick={() => { setRevokeTarget(a); setRevokeReason(''); }}
                          className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                        >
                          <Undo2 className="w-3.5 h-3.5" /> İptal Et
                        </button>
                      )}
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

      {/* ── Revoke Modal ───────────────────────────────────────────────── */}
      {revokeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setRevokeTarget(null)}>
          <div className="bg-zinc-800 rounded-xl p-6 w-full max-w-md border border-zinc-700" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-100 mb-1">Aksiyonu İptal Et</h3>
            <p className="text-sm text-zinc-400 mb-4">
              <span className="text-zinc-200 font-medium">{revokeTarget.target.username}</span> kullanıcısına uygulanan{' '}
              <span className={cn('font-medium', TYPE_CONFIG[revokeTarget.type].color.split(' ')[0])}>
                {TYPE_CONFIG[revokeTarget.type].label}
              </span>{' '} aksiyonunu iptal ediyorsunuz.
            </p>
            <textarea
              className="w-full bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500 mb-4"
              rows={3}
              placeholder="İptal sebebi"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setRevokeTarget(null)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200">
                Vazgeç
              </button>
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
