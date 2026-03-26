'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  Image, User, Server, FileText, Link2, Eye,
  ChevronLeft, ChevronRight, CheckCircle, XCircle,
  AlertTriangle, Clock, UserPlus, UserMinus,
  ArrowUpCircle,
} from 'lucide-react';

const TYPE_CONFIG: Record<string, { label: string; icon: any; color: string }> = {
  AVATAR: { label: 'Avatar', icon: User, color: 'text-blue-400 bg-blue-500/15' },
  BANNER: { label: 'Banner', icon: Image, color: 'text-purple-400 bg-purple-500/15' },
  SERVER_ICON: { label: 'Sunucu İkonu', icon: Server, color: 'text-emerald-400 bg-emerald-500/15' },
  BIO: { label: 'Biyografi', icon: FileText, color: 'text-cyan-400 bg-cyan-500/15' },
  SOCIAL_LINK: { label: 'Sosyal Link', icon: Link2, color: 'text-amber-400 bg-amber-500/15' },
  IMAGE: { label: 'Görsel', icon: Image, color: 'text-pink-400 bg-pink-500/15' },
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Bekliyor', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  IN_REVIEW: { label: 'İnceleniyor', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  APPROVED: { label: 'Onaylandı', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  REJECTED: { label: 'Reddedildi', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Düşük', color: 'text-zinc-400' },
  NORMAL: { label: 'Normal', color: 'text-blue-400' },
  HIGH: { label: 'Yüksek', color: 'text-orange-400' },
  URGENT: { label: 'Acil', color: 'text-red-400' },
};

export default function AdminContentReview() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [detailItem, setDetailItem] = useState<any>(null);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">İçerik İnceleme Kuyruğu</h1>
      <StatsCards />
      <QueueTable
        page={page} setPage={setPage}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
        onDetail={setDetailItem}
      />
      {detailItem && <DetailModal item={detailItem} onClose={() => setDetailItem(null)} />}
    </div>
  );
}

/* ── Stats ──────────────────────────────────────────────── */

function StatsCards() {
  const { data: s } = useQuery({
    queryKey: ['content-review-stats'],
    queryFn: () => adminService.getContentReviewStats(),
  });

  const cards = [
    { label: 'Bekleyen', value: s?.pending ?? 0, color: 'text-yellow-400', icon: Clock },
    { label: 'İnceleniyor', value: s?.inReview ?? 0, color: 'text-blue-400', icon: Eye },
    { label: 'Onaylanan', value: s?.approved ?? 0, color: 'text-emerald-400', icon: CheckCircle },
    { label: 'Reddedilen', value: s?.rejected ?? 0, color: 'text-red-400', icon: XCircle },
    { label: 'Acil', value: s?.urgent ?? 0, color: 'text-red-400', icon: AlertTriangle },
    { label: 'Atanmamış', value: s?.unassigned ?? 0, color: 'text-zinc-400', icon: UserPlus },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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

/* ── Queue Table ────────────────────────────────────────── */

function QueueTable({ page, setPage, statusFilter, setStatusFilter, typeFilter, setTypeFilter, priorityFilter, setPriorityFilter, onDetail }: {
  page: number; setPage: (p: number) => void;
  statusFilter: string; setStatusFilter: (s: string) => void;
  typeFilter: string; setTypeFilter: (t: string) => void;
  priorityFilter: string; setPriorityFilter: (p: string) => void;
  onDetail: (item: any) => void;
}) {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['content-review-queue', page, statusFilter, typeFilter, priorityFilter],
    queryFn: () => adminService.getContentReviewQueue({
      page, limit: 20,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      priority: priorityFilter || undefined,
    }),
  });

  const assignMutation = useMutation({
    mutationFn: (id: string) => adminService.assignContentReview(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['content-review-queue'] });
      qc.invalidateQueries({ queryKey: ['content-review-stats'] });
    },
  });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500">
          <option value="">Tüm Durumlar</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500">
          <option value="">Tüm Türler</option>
          {Object.entries(TYPE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500">
          <option value="">Tüm Öncelikler</option>
          {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Yükleniyor...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-zinc-500 text-sm">Kuyrukta içerik yok</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-700/50">
                <th className="pb-2 pr-4">Tür</th>
                <th className="pb-2 pr-4">Hedef</th>
                <th className="pb-2 pr-4">İçerik</th>
                <th className="pb-2 pr-4">Durum</th>
                <th className="pb-2 pr-4">Öncelik</th>
                <th className="pb-2 pr-4">Atanan</th>
                <th className="pb-2 pr-4">Tarih</th>
                <th className="pb-2">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-700/30">
              {items.map((item: any) => {
                const typeCfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.IMAGE;
                const TypeIcon = typeCfg.icon;
                const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.PENDING;
                const priCfg = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.NORMAL;
                const target = item.targetUser
                  ? `${item.targetUser.username}#${item.targetUser.tag}`
                  : item.targetServer?.name || '—';

                return (
                  <tr key={item.id} className="hover:bg-zinc-700/20 transition-colors">
                    <td className="py-2 pr-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${typeCfg.color}`}>
                        <TypeIcon className="w-3 h-3" /> {typeCfg.label}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-white text-xs">{target}</td>
                    <td className="py-2 pr-4 text-zinc-400 text-xs max-w-[200px] truncate">
                      {item.contentUrl ? (
                        <span className="text-indigo-400">Görsel</span>
                      ) : (
                        item.contentText || '—'
                      )}
                    </td>
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${statusCfg.color}`}>
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="py-2 pr-4">
                      <span className={`text-xs font-medium ${priCfg.color}`}>{priCfg.label}</span>
                    </td>
                    <td className="py-2 pr-4 text-zinc-400 text-xs">
                      {item.assignedTo ? `${item.assignedTo.username}` : '—'}
                    </td>
                    <td className="py-2 pr-4 text-zinc-500 text-xs">
                      {new Date(item.createdAt).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="py-2">
                      <div className="flex items-center gap-1">
                        <button onClick={() => onDetail(item)}
                          className="p-1 text-indigo-400 hover:text-indigo-300 transition-colors" title="Detay">
                          <Eye className="w-4 h-4" />
                        </button>
                        {item.status === 'PENDING' && !item.assignedToId && (
                          <button onClick={() => assignMutation.mutate(item.id)}
                            disabled={assignMutation.isPending}
                            className="p-1 text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-50" title="Üstlen">
                            <UserPlus className="w-4 h-4" />
                          </button>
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

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-zinc-500">{page} / {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages}
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Detail Modal ───────────────────────────────────────── */

function DetailModal({ item, onClose }: { item: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [reviewNotes, setReviewNotes] = useState('');

  const reviewMutation = useMutation({
    mutationFn: ({ status }: { status: string }) =>
      adminService.reviewContent(item.id, { status, reviewNotes: reviewNotes || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['content-review-queue'] });
      qc.invalidateQueries({ queryKey: ['content-review-stats'] });
      onClose();
    },
  });

  const unassignMutation = useMutation({
    mutationFn: () => adminService.unassignContentReview(item.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['content-review-queue'] });
      qc.invalidateQueries({ queryKey: ['content-review-stats'] });
      onClose();
    },
  });

  const typeCfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.IMAGE;
  const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.PENDING;
  const priCfg = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.NORMAL;
  const isReviewable = item.status === 'PENDING' || item.status === 'IN_REVIEW';

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-zinc-800 border border-zinc-700 rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">İçerik İnceleme Detayı</h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full text-xs border ${statusCfg.color}`}>{statusCfg.label}</span>
            <span className={`text-xs font-medium ${priCfg.color}`}>{priCfg.label}</span>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-zinc-500">Tür:</span>{' '}
            <span className={`inline-flex items-center gap-1 ${typeCfg.color} px-2 py-0.5 rounded-full text-xs`}>
              <typeCfg.icon className="w-3 h-3" /> {typeCfg.label}
            </span>
          </div>
          <div>
            <span className="text-zinc-500">Hedef:</span>{' '}
            <span className="text-white">
              {item.targetUser ? `${item.targetUser.username}#${item.targetUser.tag}` : item.targetServer?.name || '—'}
            </span>
          </div>
          {item.assignedTo && (
            <div>
              <span className="text-zinc-500">Atanan:</span>{' '}
              <span className="text-white">{item.assignedTo.username}#{item.assignedTo.tag}</span>
            </div>
          )}
          {item.reviewer && (
            <div>
              <span className="text-zinc-500">İnceleyen:</span>{' '}
              <span className="text-white">{item.reviewer.username}#{item.reviewer.tag}</span>
            </div>
          )}
          <div>
            <span className="text-zinc-500">Oluşturulma:</span>{' '}
            <span className="text-white text-xs">{new Date(item.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {item.reviewedAt && (
            <div>
              <span className="text-zinc-500">İncelenme:</span>{' '}
              <span className="text-white text-xs">{new Date(item.reviewedAt).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
        </div>

        {/* Content preview */}
        {item.contentUrl && (
          <div className="space-y-1">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Görsel Önizleme</p>
            <div className="bg-zinc-900/50 rounded-lg p-3 flex justify-center">
              <img
                src={item.contentUrl}
                alt="İçerik"
                className="max-h-64 rounded-lg object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
          </div>
        )}

        {item.contentText && (
          <div className="space-y-1">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Metin İçeriği</p>
            <div className="bg-zinc-900/50 rounded-lg p-3 text-sm text-white whitespace-pre-wrap break-words">
              {item.contentText}
            </div>
          </div>
        )}

        {item.reviewNotes && (
          <div className="space-y-1">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">İnceleme Notu</p>
            <div className="bg-zinc-900/50 rounded-lg p-3 text-sm text-zinc-300">{item.reviewNotes}</div>
          </div>
        )}

        {/* Actions */}
        {isReviewable && (
          <>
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

            <div className="flex items-center gap-2 justify-end flex-wrap">
              {item.assignedToId && (
                <button onClick={() => unassignMutation.mutate()}
                  disabled={unassignMutation.isPending}
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg disabled:opacity-50 transition-colors">
                  <UserMinus className="w-4 h-4" /> Atamayı Kaldır
                </button>
              )}
              <button onClick={onClose}
                className="px-4 py-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors">
                İptal
              </button>
              <button onClick={() => reviewMutation.mutate({ status: 'REJECTED' })}
                disabled={reviewMutation.isPending}
                className="inline-flex items-center gap-1 px-4 py-2 text-sm bg-red-600 hover:bg-red-500 text-white rounded-lg disabled:opacity-50 transition-colors">
                <XCircle className="w-4 h-4" /> Reddet
              </button>
              <button onClick={() => reviewMutation.mutate({ status: 'APPROVED' })}
                disabled={reviewMutation.isPending}
                className="inline-flex items-center gap-1 px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 transition-colors">
                <CheckCircle className="w-4 h-4" /> Onayla
              </button>
            </div>
          </>
        )}

        {!isReviewable && (
          <div className="flex justify-end">
            <button onClick={onClose}
              className="px-4 py-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors">
              Kapat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
