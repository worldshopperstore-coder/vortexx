'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/admin.service';
import { Search, ChevronLeft, ChevronRight, Server, Eye, ArrowUpDown } from 'lucide-react';

interface ServerRow {
  id: string;
  name: string;
  iconKey: string | null;
  ownerId: string;
  boostCount: number;
  boostLevel: number;
  isDiscoverable: boolean;
  vanityUrl: string | null;
  createdAt: string;
  owner: { id: string; username: string; tag: string };
  _count: { members: number; channels: number; bans: number };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

interface AdminServerListProps {
  onSelectServer: (serverId: string) => void;
}

export default function AdminServerList({ onSelectServer }: AdminServerListProps) {
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const fetchServers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getServers({
        page,
        limit: 20,
        search: search || undefined,
        sortBy,
        sortOrder,
      });
      setServers(res.servers);
      setPagination(res.pagination);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Sunucular yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, sortOrder]);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  useEffect(() => {
    setPage(1);
  }, [search, sortBy, sortOrder]);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Server className="w-5 h-5 text-emerald-400" />
          Sunucu Yönetimi
        </h2>
        <span className="text-sm text-zinc-500">{pagination.total} sunucu</span>
      </div>

      {/* Search */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Sunucu adı, ID veya vanity URL ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50 text-zinc-400 text-left">
                <th className="px-4 py-3 font-medium">Sunucu</th>
                <th className="px-4 py-3 font-medium">Sahip</th>
                <th
                  className="px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => toggleSort('members')}
                >
                  <span className="flex items-center gap-1">
                    Üye
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">Kanal</th>
                <th
                  className="px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => toggleSort('boostLevel')}
                >
                  <span className="flex items-center gap-1">
                    Boost
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="px-4 py-3 font-medium">Keşif</th>
                <th
                  className="px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => toggleSort('createdAt')}
                >
                  <span className="flex items-center gap-1">
                    Oluşturma
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="px-4 py-3 font-medium w-10"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-700/30">
                    <td colSpan={8} className="px-4 py-3">
                      <div className="h-5 bg-zinc-700/50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : servers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-zinc-500">
                    Sunucu bulunamadı
                  </td>
                </tr>
              ) : (
                servers.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors cursor-pointer"
                    onClick={() => onSelectServer(s.id)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs text-white font-medium shrink-0">
                          {s.name[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white truncate max-w-[180px]">{s.name}</p>
                          {s.vanityUrl && (
                            <p className="text-[10px] text-zinc-500 truncate">/{s.vanityUrl}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-400 text-xs truncate max-w-[140px]">
                      {s.owner.username}<span className="text-zinc-500">#{s.owner.tag}</span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{s._count.members}</td>
                    <td className="px-4 py-3 text-zinc-400">{s._count.channels}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium text-purple-400">
                        Lv{s.boostLevel} ({s.boostCount})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {s.isDiscoverable ? (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400">Açık</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-zinc-500/20 text-zinc-500">Kapalı</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">{formatDate(s.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Eye className="w-4 h-4 text-zinc-500 hover:text-white transition-colors" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-700/50">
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
    </div>
  );
}
