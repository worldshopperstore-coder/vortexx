'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/admin.service';
import { Search, ChevronLeft, ChevronRight, Users, Filter, Eye } from 'lucide-react';

interface UserRow {
  id: string;
  username: string;
  tag: string;
  email: string;
  avatarKey: string | null;
  premiumTier: string;
  role: string;
  isVerified: boolean;
  isDisabled: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-500/20 text-red-400',
  MODERATOR: 'bg-orange-500/20 text-orange-400',
  SUPPORT: 'bg-blue-500/20 text-blue-400',
  USER: 'bg-zinc-500/20 text-zinc-400',
};

const PREMIUM_COLORS: Record<string, string> = {
  NONE: 'text-zinc-500',
  BASIC: 'text-emerald-400',
  PRO: 'text-purple-400',
  ULTRA: 'text-amber-400',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

interface AdminUserListProps {
  onSelectUser: (userId: string) => void;
}

export default function AdminUserList({ onSelectUser }: AdminUserListProps) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [premiumFilter, setPremiumFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, any> = { page, limit: 20 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      if (premiumFilter) params.premiumTier = premiumFilter;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await adminService.getUsers(params);
      setUsers(res.users);
      setPagination(res.pagination);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Kullanıcılar yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, premiumFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, premiumFilter, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-400" />
          Kullanıcı Yönetimi
        </h2>
        <span className="text-sm text-zinc-500">{pagination.total} kullanıcı</span>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Kullanıcı adı veya e-posta ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">Tüm Roller</option>
          <option value="USER">User</option>
          <option value="MODERATOR">Moderator</option>
          <option value="SUPPORT">Support</option>
          <option value="ADMIN">Admin</option>
        </select>

        <select
          value={premiumFilter}
          onChange={(e) => setPremiumFilter(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">Tüm Premium</option>
          <option value="NONE">None</option>
          <option value="BASIC">Basic</option>
          <option value="PRO">Pro</option>
          <option value="ULTRA">Ultra</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="all">Tüm Durum</option>
          <option value="active">Aktif</option>
          <option value="disabled">Devre Dışı</option>
        </select>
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
                <th className="px-4 py-3 font-medium">Kullanıcı</th>
                <th className="px-4 py-3 font-medium">E-posta</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Premium</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium">Kayıt</th>
                <th className="px-4 py-3 font-medium w-10"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-zinc-700/30">
                    <td colSpan={7} className="px-4 py-3">
                      <div className="h-5 bg-zinc-700/50 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                    Kullanıcı bulunamadı
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors cursor-pointer"
                    onClick={() => onSelectUser(u.id)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs text-white font-medium shrink-0">
                          {u.username[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white truncate">
                            {u.username}<span className="text-zinc-500">#{u.tag}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-400 truncate max-w-[200px]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[u.role] || ROLE_COLORS.USER}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${PREMIUM_COLORS[u.premiumTier] || PREMIUM_COLORS.NONE}`}>
                        {u.premiumTier}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.isDisabled ? (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400">Devre Dışı</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-400">Aktif</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">{formatDate(u.createdAt)}</td>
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
