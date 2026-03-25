'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle, Clock, CheckCircle2, XCircle, User, MessageSquare,
  Server, Filter, ChevronDown, UserPlus, UserMinus, StickyNote,
  ArrowUpCircle, ArrowDownCircle, Loader2, RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminService } from '@/services/admin.service';

type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
type Status = 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';

interface StaffMember {
  id: string; username: string; tag: string; avatarKey: string | null; role: string;
}

interface Report {
  id: string;
  reporterId: string;
  targetType: string;
  targetId: string;
  reason: string;
  details: string | null;
  status: Status;
  priority: Priority;
  assignedToId: string | null;
  assignedAt: string | null;
  notes: string | null;
  reviewedAt: string | null;
  createdAt: string;
  reporter: { id: string; username: string; tag: string; avatarKey: string | null };
  assignedTo: { id: string; username: string; tag: string; avatarKey: string | null } | null;
}

interface QueueStats {
  pending: number; inReview: number; resolved: number; dismissed: number;
  urgent: number; high: number; unassigned: number;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; icon: typeof ArrowUpCircle }> = {
  URGENT: { label: 'Acil', color: 'text-red-400 bg-red-500/15', icon: AlertTriangle },
  HIGH: { label: 'Yüksek', color: 'text-orange-400 bg-orange-500/15', icon: ArrowUpCircle },
  NORMAL: { label: 'Normal', color: 'text-blue-400 bg-blue-500/15', icon: Clock },
  LOW: { label: 'Düşük', color: 'text-zinc-400 bg-zinc-500/15', icon: ArrowDownCircle },
};

const STATUS_CONFIG: Record<Status, { label: string; color: string; icon: typeof Clock }> = {
  PENDING: { label: 'Bekliyor', color: 'text-yellow-400 bg-yellow-500/15', icon: Clock },
  IN_REVIEW: { label: 'İnceleniyor', color: 'text-blue-400 bg-blue-500/15', icon: User },
  RESOLVED: { label: 'Çözüldü', color: 'text-green-400 bg-green-500/15', icon: CheckCircle2 },
  DISMISSED: { label: 'Reddedildi', color: 'text-zinc-400 bg-zinc-500/15', icon: XCircle },
};

const TARGET_ICONS: Record<string, typeof User> = { User, Message: MessageSquare, Server };

export default function AdminReportQueue() {
  const qc = useQueryClient();
  const [filters, setFilters] = useState({ status: 'all', priority: 'all', targetType: 'all', assignedToId: '' });
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [showAssignDropdown, setShowAssignDropdown] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['report-queue', page, filters],
    queryFn: () => adminService.getReportQueue({ page, limit: 15, ...filters }),
  });

  const { data: staff = [] } = useQuery<StaffMember[]>({
    queryKey: ['report-queue-staff'],
    queryFn: () => adminService.getStaffMembers(),
  });

  const reports: Report[] = data?.reports ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };
  const stats: QueueStats | null = data?.stats ?? null;

  const assignMut = useMutation({
    mutationFn: ({ id, assigneeId }: { id: string; assigneeId: string }) =>
      adminService.assignReport(id, assigneeId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['report-queue'] }); setShowAssignDropdown(null); },
  });

  const unassignMut = useMutation({
    mutationFn: (id: string) => adminService.unassignReport(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['report-queue'] }),
  });

  const priorityMut = useMutation({
    mutationFn: ({ id, priority }: { id: string; priority: string }) =>
      adminService.updateReportPriority(id, priority),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['report-queue'] }),
  });

  const resolveMut = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes: string | null }) =>
      adminService.resolveReport(id, status, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['report-queue'] });
      setSelectedReport(null);
    },
  });

  const notesMut = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      adminService.updateReportNotes(id, notes),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['report-queue'] }),
  });

  const formatDate = (d: string) => new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Rapor Kuyruğu</h2>
        <button onClick={() => refetch()} className="btn btn-ghost btn-sm flex items-center gap-1.5">
          <RefreshCw size={14} /> Yenile
        </button>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {([
            { label: 'Bekleyen', value: stats.pending, color: 'text-yellow-400' },
            { label: 'İncelenen', value: stats.inReview, color: 'text-blue-400' },
            { label: 'Çözülen', value: stats.resolved, color: 'text-green-400' },
            { label: 'Reddedilen', value: stats.dismissed, color: 'text-zinc-400' },
            { label: 'Acil', value: stats.urgent, color: 'text-red-400' },
            { label: 'Yüksek', value: stats.high, color: 'text-orange-400' },
            { label: 'Atanmamış', value: stats.unassigned, color: 'text-purple-400' },
          ] as const).map((s) => (
            <div key={s.label} className="card p-3 text-center">
              <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
              <p className="text-xs text-zinc-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-1.5 text-sm text-zinc-400">
          <Filter size={14} /> Filtre:
        </div>
        <select
          value={filters.status}
          onChange={(e) => { setFilters((f) => ({ ...f, status: e.target.value })); setPage(1); }}
          className="vortex-input w-auto text-sm py-1.5"
        >
          <option value="all">Tüm Durumlar</option>
          <option value="PENDING">Bekliyor</option>
          <option value="IN_REVIEW">İnceleniyor</option>
          <option value="RESOLVED">Çözüldü</option>
          <option value="DISMISSED">Reddedildi</option>
        </select>
        <select
          value={filters.priority}
          onChange={(e) => { setFilters((f) => ({ ...f, priority: e.target.value })); setPage(1); }}
          className="vortex-input w-auto text-sm py-1.5"
        >
          <option value="all">Tüm Öncelikler</option>
          <option value="URGENT">Acil</option>
          <option value="HIGH">Yüksek</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Düşük</option>
        </select>
        <select
          value={filters.targetType}
          onChange={(e) => { setFilters((f) => ({ ...f, targetType: e.target.value })); setPage(1); }}
          className="vortex-input w-auto text-sm py-1.5"
        >
          <option value="all">Tüm Hedefler</option>
          <option value="User">Kullanıcı</option>
          <option value="Message">Mesaj</option>
          <option value="Server">Sunucu</option>
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={28} className="animate-spin text-brand-400" />
        </div>
      ) : reports.length === 0 ? (
        <div className="card p-12 text-center text-zinc-500">
          <AlertTriangle size={32} className="mx-auto mb-2 opacity-40" />
          <p>Kuyrukta rapor bulunamadı.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-surface-700/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700/50 bg-surface-800/50 text-left text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">Öncelik</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Hedef</th>
                <th className="px-4 py-3">Sebep</th>
                <th className="px-4 py-3">Raporlayan</th>
                <th className="px-4 py-3">Atanan</th>
                <th className="px-4 py-3">Tarih</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700/30">
              {reports.map((r) => {
                const pCfg = PRIORITY_CONFIG[r.priority] ?? PRIORITY_CONFIG.NORMAL;
                const sCfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG.PENDING;
                const PIcon = pCfg.icon;
                const SIcon = sCfg.icon;
                const TIcon = TARGET_ICONS[r.targetType] ?? User;
                return (
                  <tr key={r.id} className="hover:bg-surface-800/40 transition-colors">
                    {/* Priority */}
                    <td className="px-4 py-3">
                      <div className="relative">
                        <select
                          value={r.priority}
                          onChange={(e) => priorityMut.mutate({ id: r.id, priority: e.target.value })}
                          className={cn('appearance-none rounded-md px-2 py-1 text-xs font-semibold cursor-pointer border-0 outline-none', pCfg.color)}
                        >
                          {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium', sCfg.color)}>
                        <SIcon size={12} /> {sCfg.label}
                      </span>
                    </td>
                    {/* Target */}
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-300">
                        <TIcon size={12} className="text-zinc-500" />
                        {r.targetType}
                        <span className="text-zinc-600 font-mono text-[10px]">{r.targetId.slice(0, 8)}…</span>
                      </span>
                    </td>
                    {/* Reason */}
                    <td className="px-4 py-3 max-w-[180px]">
                      <p className="text-zinc-300 truncate" title={r.reason}>{r.reason}</p>
                      {r.details && <p className="text-[11px] text-zinc-500 truncate mt-0.5" title={r.details}>{r.details}</p>}
                    </td>
                    {/* Reporter */}
                    <td className="px-4 py-3">
                      <span className="text-zinc-300 text-xs">{r.reporter.username}#{r.reporter.tag}</span>
                    </td>
                    {/* Assigned */}
                    <td className="px-4 py-3">
                      {r.assignedTo ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-brand-400">{r.assignedTo.username}</span>
                          <button
                            onClick={() => unassignMut.mutate(r.id)}
                            className="text-zinc-500 hover:text-red-400 transition-colors"
                            title="Atanmayı kaldır"
                          >
                            <UserMinus size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <button
                            onClick={() => setShowAssignDropdown(showAssignDropdown === r.id ? null : r.id)}
                            className="text-xs text-zinc-500 hover:text-brand-400 flex items-center gap-1 transition-colors"
                          >
                            <UserPlus size={12} /> Ata
                          </button>
                          {showAssignDropdown === r.id && (
                            <div className="absolute left-0 top-full mt-1 z-50 w-48 bg-surface-700 border border-surface-600 rounded-lg shadow-xl py-1">
                              {staff.map((s) => (
                                <button
                                  key={s.id}
                                  onClick={() => assignMut.mutate({ id: r.id, assigneeId: s.id })}
                                  className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-surface-600 transition-colors"
                                >
                                  {s.username}#{s.tag} <span className="text-zinc-500">({s.role})</span>
                                </button>
                              ))}
                              {staff.length === 0 && <p className="px-3 py-2 text-xs text-zinc-500">Personel yok</p>}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    {/* Date */}
                    <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setSelectedReport(r); setNotesDraft(r.notes ?? ''); }}
                          className="p-1.5 rounded hover:bg-surface-700 text-zinc-400 hover:text-white transition-colors"
                          title="Detay"
                        >
                          <StickyNote size={14} />
                        </button>
                        {(r.status === 'PENDING' || r.status === 'IN_REVIEW') && (
                          <>
                            <button
                              onClick={() => resolveMut.mutate({ id: r.id, status: 'RESOLVED', notes: null })}
                              className="p-1.5 rounded hover:bg-green-500/15 text-zinc-400 hover:text-green-400 transition-colors"
                              title="Çöz"
                            >
                              <CheckCircle2 size={14} />
                            </button>
                            <button
                              onClick={() => resolveMut.mutate({ id: r.id, status: 'DISMISSED', notes: null })}
                              className="p-1.5 rounded hover:bg-red-500/15 text-zinc-400 hover:text-red-400 transition-colors"
                              title="Reddet"
                            >
                              <XCircle size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-zinc-500">
            Toplam {pagination.total} rapor — Sayfa {pagination.page}/{pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn btn-ghost btn-sm"
            >
              Önceki
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              className="btn btn-ghost btn-sm"
            >
              Sonraki
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedReport(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-surface-800 border border-surface-700/50 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Rapor Detayı</h3>
              <button onClick={() => setSelectedReport(null)} className="text-zinc-400 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-zinc-500 text-xs mb-0.5">Hedef</p>
                <p className="text-zinc-200">{selectedReport.targetType} — {selectedReport.targetId.slice(0, 12)}…</p>
              </div>
              <div>
                <p className="text-zinc-500 text-xs mb-0.5">Raporlayan</p>
                <p className="text-zinc-200">{selectedReport.reporter.username}#{selectedReport.reporter.tag}</p>
              </div>
              <div>
                <p className="text-zinc-500 text-xs mb-0.5">Öncelik</p>
                <span className={cn('inline-flex rounded px-2 py-0.5 text-xs font-semibold', PRIORITY_CONFIG[selectedReport.priority]?.color)}>
                  {PRIORITY_CONFIG[selectedReport.priority]?.label}
                </span>
              </div>
              <div>
                <p className="text-zinc-500 text-xs mb-0.5">Durum</p>
                <span className={cn('inline-flex rounded px-2 py-0.5 text-xs font-semibold', STATUS_CONFIG[selectedReport.status]?.color)}>
                  {STATUS_CONFIG[selectedReport.status]?.label}
                </span>
              </div>
              <div className="col-span-2">
                <p className="text-zinc-500 text-xs mb-0.5">Sebep</p>
                <p className="text-zinc-200">{selectedReport.reason}</p>
              </div>
              {selectedReport.details && (
                <div className="col-span-2">
                  <p className="text-zinc-500 text-xs mb-0.5">Detay</p>
                  <p className="text-zinc-300 text-sm whitespace-pre-wrap">{selectedReport.details}</p>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Moderatör Notları
              </label>
              <textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="vortex-input w-full resize-none"
                rows={3}
                placeholder="Not ekle…"
              />
              <button
                onClick={() => notesMut.mutate({ id: selectedReport.id, notes: notesDraft })}
                disabled={notesMut.isPending}
                className="btn btn-primary btn-sm mt-2"
              >
                {notesMut.isPending ? 'Kaydediliyor…' : 'Notu Kaydet'}
              </button>
            </div>

            {/* Action buttons */}
            {(selectedReport.status === 'PENDING' || selectedReport.status === 'IN_REVIEW') && (
              <div className="flex gap-2 pt-2 border-t border-surface-700/50">
                <button
                  onClick={() => resolveMut.mutate({ id: selectedReport.id, status: 'RESOLVED', notes: notesDraft || null })}
                  className="btn btn-sm flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle2 size={14} /> Çözüldü
                </button>
                <button
                  onClick={() => resolveMut.mutate({ id: selectedReport.id, status: 'DISMISSED', notes: notesDraft || null })}
                  className="btn btn-sm flex-1 bg-zinc-600 hover:bg-zinc-700 text-white"
                >
                  <XCircle size={14} /> Reddet
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
