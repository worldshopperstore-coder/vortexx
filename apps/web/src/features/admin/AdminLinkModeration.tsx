'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  Shield, Globe, AlertTriangle, Plus, Trash2,
  CheckCircle, XCircle, ExternalLink, Search,
  ChevronLeft, ChevronRight, Eye,
} from 'lucide-react';

const ACTION_COLORS: Record<string, string> = {
  BLOCK: 'bg-red-500/20 text-red-400 border-red-500/30',
  ALLOW: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  RESOLVED: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  DISMISSED: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Bekliyor',
  RESOLVED: 'Çözüldü',
  DISMISSED: 'Reddedildi',
};

export default function AdminLinkModeration() {
  const [tab, setTab] = useState<'rules' | 'reports'>('rules');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Link Moderasyon</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('rules')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === 'rules' ? 'bg-indigo-600 text-white' : 'bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Domain Kuralları
          </button>
          <button
            onClick={() => setTab('reports')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              tab === 'reports' ? 'bg-indigo-600 text-white' : 'bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Link Raporları
          </button>
        </div>
      </div>

      <StatsCards />
      {tab === 'rules' ? <DomainRulesSection /> : <LinkReportsSection />}
    </div>
  );
}

/* ── Stats ──────────────────────────────────────────────── */

function StatsCards() {
  const { data: stats } = useQuery({
    queryKey: ['link-moderation-stats'],
    queryFn: () => adminService.getLinkModerationStats(),
  });

  const cards = [
    { icon: Shield, label: 'Toplam Kural', value: stats?.rules?.total ?? 0, color: 'text-blue-400' },
    { icon: XCircle, label: 'Engelli Domain', value: stats?.rules?.block ?? 0, color: 'text-red-400' },
    { icon: CheckCircle, label: 'İzinli Domain', value: stats?.rules?.allow ?? 0, color: 'text-emerald-400' },
    { icon: AlertTriangle, label: 'Bekleyen Rapor', value: stats?.reports?.pending ?? 0, color: 'text-yellow-400' },
    { icon: Eye, label: 'Çözülen Rapor', value: stats?.reports?.resolved ?? 0, color: 'text-emerald-400' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 text-center">
          <c.icon className={`w-5 h-5 mx-auto mb-2 ${c.color}`} />
          <p className="text-xl font-bold text-white">{c.value}</p>
          <p className="text-xs text-zinc-500">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Domain Rules ─────────────────────────────────────── */

function DomainRulesSection() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [newAction, setNewAction] = useState('BLOCK');
  const [newReason, setNewReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['domain-rules', page, actionFilter, search],
    queryFn: () => adminService.getDomainRules({ page, limit: 20, action: actionFilter || undefined, search: search || undefined }),
  });

  const addMutation = useMutation({
    mutationFn: () => adminService.addDomainRule({ domain: newDomain, action: newAction, reason: newReason || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domain-rules'] });
      qc.invalidateQueries({ queryKey: ['link-moderation-stats'] });
      setShowAdd(false);
      setNewDomain('');
      setNewReason('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteDomainRule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['domain-rules'] });
      qc.invalidateQueries({ queryKey: ['link-moderation-stats'] });
    },
  });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4" /> Domain Kuralları
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Domain ara..."
              className="bg-zinc-900 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 w-48"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">Tümü</option>
            <option value="BLOCK">Engelli</option>
            <option value="ALLOW">İzinli</option>
          </select>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            <Plus className="w-3 h-3" /> Kural Ekle
          </button>
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="flex items-end gap-3 p-3 bg-zinc-900/50 rounded-lg flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-zinc-500 mb-1">Domain</label>
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="example.com"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">İşlem</label>
            <select
              value={newAction}
              onChange={(e) => setNewAction(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="BLOCK">Engelle</option>
              <option value="ALLOW">İzin Ver</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-zinc-500 mb-1">Sebep (opsiyonel)</label>
            <input
              type="text"
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder="Sebep..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => addMutation.mutate()}
            disabled={!newDomain || addMutation.isPending}
            className="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 transition-colors"
          >
            {addMutation.isPending ? 'Ekleniyor...' : 'Ekle'}
          </button>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Yükleniyor...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Henüz kural eklenmemiş</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-700/50">
                <th className="pb-2 pr-4">Domain</th>
                <th className="pb-2 pr-4">İşlem</th>
                <th className="pb-2 pr-4">Sebep</th>
                <th className="pb-2 pr-4">Ekleyen</th>
                <th className="pb-2 pr-4">Tarih</th>
                <th className="pb-2">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-700/30">
              {items.map((rule: any) => (
                <tr key={rule.id} className="hover:bg-zinc-700/20 transition-colors">
                  <td className="py-2 pr-4 text-white font-medium">{rule.domain}</td>
                  <td className="py-2 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${ACTION_COLORS[rule.action] || ''}`}>
                      {rule.action === 'BLOCK' ? 'Engelli' : 'İzinli'}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-zinc-400 max-w-[200px] truncate">{rule.reason || '—'}</td>
                  <td className="py-2 pr-4 text-zinc-400">{rule.addedBy ? `${rule.addedBy.username}#${rule.addedBy.tag}` : '—'}</td>
                  <td className="py-2 pr-4 text-zinc-500 text-xs">{new Date(rule.createdAt).toLocaleDateString('tr-TR')}</td>
                  <td className="py-2">
                    <button
                      onClick={() => deleteMutation.mutate(rule.id)}
                      disabled={deleteMutation.isPending}
                      className="p-1 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-zinc-500">{page} / {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Link Reports ─────────────────────────────────────── */

function LinkReportsSection() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [reviewModal, setReviewModal] = useState<any>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['link-reports', page, statusFilter],
    queryFn: () => adminService.getLinkReports({ page, limit: 20, status: statusFilter || undefined }),
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminService.reviewLinkReport(id, { status, reviewNotes: reviewNotes || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['link-reports'] });
      qc.invalidateQueries({ queryKey: ['link-moderation-stats'] });
      setReviewModal(null);
      setReviewNotes('');
    },
  });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Link Raporları
        </h3>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">Tümü</option>
          <option value="PENDING">Bekliyor</option>
          <option value="RESOLVED">Çözüldü</option>
          <option value="DISMISSED">Reddedildi</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Yükleniyor...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Henüz rapor yok</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-700/50">
                <th className="pb-2 pr-4">Raporlayan</th>
                <th className="pb-2 pr-4">Hedef</th>
                <th className="pb-2 pr-4">Platform</th>
                <th className="pb-2 pr-4">URL</th>
                <th className="pb-2 pr-4">Sebep</th>
                <th className="pb-2 pr-4">Durum</th>
                <th className="pb-2 pr-4">Tarih</th>
                <th className="pb-2">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-700/30">
              {items.map((r: any) => (
                <tr key={r.id} className="hover:bg-zinc-700/20 transition-colors">
                  <td className="py-2 pr-4 text-white">{r.reporter?.username}#{r.reporter?.tag}</td>
                  <td className="py-2 pr-4 text-white">{r.targetUser?.username}#{r.targetUser?.tag}</td>
                  <td className="py-2 pr-4 text-zinc-400 capitalize">{r.platform}</td>
                  <td className="py-2 pr-4">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 text-xs max-w-[200px] truncate">
                      {r.url} <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </td>
                  <td className="py-2 pr-4 text-zinc-400 max-w-[150px] truncate">{r.reason}</td>
                  <td className="py-2 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${STATUS_COLORS[r.status] || ''}`}>
                      {STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-zinc-500 text-xs">{new Date(r.createdAt).toLocaleDateString('tr-TR')}</td>
                  <td className="py-2">
                    {r.status === 'PENDING' && (
                      <button
                        onClick={() => { setReviewModal(r); setReviewNotes(''); }}
                        className="px-2 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors"
                      >
                        İncele
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-zinc-500">{page} / {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setReviewModal(null)}>
          <div className="bg-zinc-800 border border-zinc-700 rounded-xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white">Link Raporu İnceleme</h3>

            <div className="space-y-2 text-sm">
              <div><span className="text-zinc-500">Raporlayan:</span> <span className="text-white">{reviewModal.reporter?.username}#{reviewModal.reporter?.tag}</span></div>
              <div><span className="text-zinc-500">Hedef:</span> <span className="text-white">{reviewModal.targetUser?.username}#{reviewModal.targetUser?.tag}</span></div>
              <div><span className="text-zinc-500">Platform:</span> <span className="text-white capitalize">{reviewModal.platform}</span></div>
              <div>
                <span className="text-zinc-500">URL:</span>{' '}
                <a href={reviewModal.url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1">
                  {reviewModal.url} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div><span className="text-zinc-500">Sebep:</span> <span className="text-white">{reviewModal.reason}</span></div>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">İnceleme Notu (opsiyonel)</label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={2}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                placeholder="Not ekle..."
              />
            </div>

            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setReviewModal(null)}
                className="px-4 py-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors"
              >
                İptal
              </button>
              <button
                onClick={() => reviewMutation.mutate({ id: reviewModal.id, status: 'DISMISSED' })}
                disabled={reviewMutation.isPending}
                className="px-4 py-2 text-sm bg-zinc-600 hover:bg-zinc-500 text-white rounded-lg disabled:opacity-50 transition-colors"
              >
                Reddet
              </button>
              <button
                onClick={() => reviewMutation.mutate({ id: reviewModal.id, status: 'RESOLVED' })}
                disabled={reviewMutation.isPending}
                className="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 transition-colors"
              >
                Çözüldü
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
