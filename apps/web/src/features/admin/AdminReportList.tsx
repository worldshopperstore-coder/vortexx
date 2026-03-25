'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/admin.service';
import {
  Search, ChevronLeft, ChevronRight, Flag, CheckCircle, XCircle, Clock, Eye,
} from 'lucide-react';

interface ReportRow {
  id: string;
  reporterId: string;
  targetType: string;
  targetId: string;
  reason: string;
  details: string | null;
  status: string;
  reviewedAt: string | null;
  createdAt: string;
  reporter: {
    id: string;
    username: string;
    tag: string;
    avatarKey: string | null;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const STATUS_CONFIG: Record<string, { label: string; class: string; icon: any }> = {
  PENDING: { label: 'Beklemede', class: 'bg-yellow-500/20 text-yellow-400', icon: Clock },
  REVIEWED: { label: 'İncelendi', class: 'bg-blue-500/20 text-blue-400', icon: Eye },
  RESOLVED: { label: 'Çözüldü', class: 'bg-green-500/20 text-green-400', icon: CheckCircle },
  DISMISSED: { label: 'Reddedildi', class: 'bg-zinc-500/20 text-zinc-400', icon: XCircle },
};

const TARGET_TYPE_LABELS: Record<string, string> = {
  User: 'Kullanıcı',
  Message: 'Mesaj',
  Server: 'Sunucu',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}dk önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}sa önce`;
  const d = Math.floor(h / 24);
  return `${d}g önce`;
}

export default function AdminReportList() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [targetTypeFilter, setTargetTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getReports({
        page,
        limit: 20,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        targetType: targetTypeFilter !== 'all' ? targetTypeFilter : undefined,
      });
      setReports(res.reports);
      setPagination(res.pagination);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Raporlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, targetTypeFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, targetTypeFilter]);

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    setUpdating(reportId);
    try {
      await adminService.updateReportStatus(reportId, newStatus);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, status: newStatus, reviewedAt: newStatus !== 'PENDING' ? new Date().toISOString() : null }
            : r,
        ),
      );
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Rapor durumu güncellenemedi');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Flag className="w-5 h-5 text-red-400" />
          Rapor Kuyruğu
        </h2>
        <span className="text-sm text-zinc-500">{pagination.total} rapor</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="all">Tüm Durumlar</option>
          <option value="PENDING">Beklemede</option>
          <option value="REVIEWED">İncelendi</option>
          <option value="RESOLVED">Çözüldü</option>
          <option value="DISMISSED">Reddedildi</option>
        </select>

        <select
          value={targetTypeFilter}
          onChange={(e) => setTargetTypeFilter(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="all">Tüm Hedef Tipi</option>
          <option value="User">Kullanıcı</option>
          <option value="Message">Mesaj</option>
          <option value="Server">Sunucu</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Report List */}
      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4">
              <div className="h-5 bg-zinc-700/50 rounded animate-pulse" />
            </div>
          ))
        ) : reports.length === 0 ? (
          <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-8 text-center text-zinc-500">
            Rapor bulunamadı
          </div>
        ) : (
          reports.map((r) => {
            const config = STATUS_CONFIG[r.status] || STATUS_CONFIG.PENDING;
            const StatusIcon = config.icon;
            const isExpanded = expandedId === r.id;

            return (
              <div
                key={r.id}
                className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden"
              >
                {/* Report Header */}
                <div
                  className="flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-zinc-700/20 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : r.id)}
                >
                  {/* Status Icon */}
                  <StatusIcon className={`w-4 h-4 shrink-0 ${config.class.split(' ')[1]}`} />

                  {/* Reporter */}
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-[10px] text-white font-medium shrink-0">
                      {r.reporter.username[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm text-zinc-300 truncate">
                      {r.reporter.username}
                    </span>
                  </div>

                  {/* Target Type */}
                  <span className="px-2 py-0.5 rounded-full text-xs bg-zinc-700/50 text-zinc-400 shrink-0">
                    {TARGET_TYPE_LABELS[r.targetType] || r.targetType}
                  </span>

                  {/* Reason */}
                  <p className="text-sm text-white flex-1 truncate">{r.reason}</p>

                  {/* Status Badge */}
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${config.class}`}>
                    {config.label}
                  </span>

                  {/* Time */}
                  <span className="text-xs text-zinc-500 shrink-0 min-w-[60px] text-right">
                    {timeAgo(r.createdAt)}
                  </span>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t border-zinc-700/50 px-4 py-3 space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-zinc-500">Rapor ID:</span>
                        <span className="ml-2 text-zinc-300 font-mono text-xs">{r.id}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500">Hedef ID:</span>
                        <span className="ml-2 text-zinc-300 font-mono text-xs">{r.targetId}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500">Oluşturma:</span>
                        <span className="ml-2 text-zinc-300">{formatDate(r.createdAt)}</span>
                      </div>
                      {r.reviewedAt && (
                        <div>
                          <span className="text-zinc-500">İnceleme:</span>
                          <span className="ml-2 text-zinc-300">{formatDate(r.reviewedAt)}</span>
                        </div>
                      )}
                    </div>

                    {r.details && (
                      <div>
                        <span className="text-xs text-zinc-500 block mb-1">Detaylar:</span>
                        <p className="text-sm text-zinc-300 bg-zinc-900/50 rounded-lg p-3">{r.details}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1">
                      {r.status === 'PENDING' && (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'REVIEWED'); }}
                            disabled={updating === r.id}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors disabled:opacity-50"
                          >
                            İncele
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'RESOLVED'); }}
                            disabled={updating === r.id}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-50"
                          >
                            Çöz
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'DISMISSED'); }}
                            disabled={updating === r.id}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-500/20 text-zinc-400 hover:bg-zinc-500/30 transition-colors disabled:opacity-50"
                          >
                            Reddet
                          </button>
                        </>
                      )}
                      {r.status === 'REVIEWED' && (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'RESOLVED'); }}
                            disabled={updating === r.id}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-50"
                          >
                            Çöz
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'DISMISSED'); }}
                            disabled={updating === r.id}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-500/20 text-zinc-400 hover:bg-zinc-500/30 transition-colors disabled:opacity-50"
                          >
                            Reddet
                          </button>
                        </>
                      )}
                      {(r.status === 'RESOLVED' || r.status === 'DISMISSED') && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'PENDING'); }}
                          disabled={updating === r.id}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
                        >
                          Yeniden Aç
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Sayfa {pagination.page} / {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg bg-zinc-700/50 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="p-1.5 rounded-lg bg-zinc-700/50 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
