'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { XpProgressBar } from '@/components/ui/XpProgressBar';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { api } from '@/services/api';

interface LeaderboardUser {
  id: string;
  username: string;
  displayName: string;
  avatarKey: string | null;
  level: number;
  totalXp: number;
  rank: number;
}

interface LeaderboardResponse {
  users: LeaderboardUser[];
  total: number;
  page: number;
  totalPages: number;
}

interface MyLevel {
  id: string;
  username: string;
  displayName: string;
  avatarKey: string | null;
  level: number;
  totalXp: number;
  currentXp: number;
  nextLevelXp: number;
  progress: number;
}

const RANK_STYLES: Record<number, string> = {
  1: 'text-yellow-400',
  2: 'text-zinc-300',
  3: 'text-amber-600',
};

export default function LeaderboardPage() {
  const [page, setPage] = useState(1);
  const currentUser = useAuthStore((s) => s.user);
  const openProfileModal = useUIStore((s) => s.openProfileModal);

  const { data: myLevel } = useQuery<MyLevel>({
    queryKey: ['my-level'],
    queryFn: async () => {
      const { data } = await api.get('/levels/@me');
      return data;
    },
  });

  const { data: leaderboard, isLoading } = useQuery<LeaderboardResponse>({
    queryKey: ['leaderboard', page],
    queryFn: async () => {
      const { data } = await api.get(`/levels/leaderboard?page=${page}&limit=20`);
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-surface-900 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <Trophy size={28} className="text-yellow-400" />
          <h1 className="text-2xl font-bold text-white">Sıralama Tablosu</h1>
        </div>

        {/* My Level Card */}
        {myLevel && (
          <div className="mb-6 rounded-xl bg-surface-800 p-4 border border-surface-600">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">Senin Seviyen</p>
            <div className="flex items-center gap-3">
              <Avatar
                src={buildStorageUrl(myLevel.avatarKey)}
                username={myLevel.username}
                size={48}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white truncate">{myLevel.displayName}</span>
                  <LevelBadge level={myLevel.level} size="md" />
                </div>
                <XpProgressBar
                  level={myLevel.level}
                  currentXp={myLevel.currentXp}
                  nextLevelXp={myLevel.nextLevelXp}
                  className="mt-1"
                />
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-500">Toplam XP</p>
                <p className="text-sm font-bold text-white">{myLevel.totalXp.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="rounded-xl bg-surface-800 overflow-hidden border border-surface-600">
          <div className="px-4 py-3 border-b border-surface-600 flex items-center justify-between">
            <p className="text-sm font-semibold text-zinc-300">Global Sıralama</p>
            {leaderboard && (
              <p className="text-xs text-zinc-500">{leaderboard.total} aktif kullanıcı</p>
            )}
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-zinc-500">Yükleniyor...</div>
          ) : !leaderboard?.users?.length ? (
            <div className="p-8 text-center text-zinc-500">Henüz sıralama verisi yok.</div>
          ) : (
            <div className="divide-y divide-surface-700">
              {leaderboard.users.map((u) => (
                <div
                  key={u.id}
                  onClick={() => openProfileModal(u.id)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 hover:bg-surface-700/50 cursor-pointer transition-colors',
                    u.id === currentUser?.id && 'bg-brand-500/5 border-l-2 border-brand-500',
                  )}
                >
                  {/* Rank */}
                  <span className={cn(
                    'w-8 text-center font-bold text-sm',
                    RANK_STYLES[u.rank] ?? 'text-zinc-500',
                  )}>
                    {u.rank <= 3 ? ['🥇', '🥈', '🥉'][u.rank - 1] : `#${u.rank}`}
                  </span>

                  {/* Avatar */}
                  <Avatar
                    src={buildStorageUrl(u.avatarKey)}
                    username={u.username}
                    size={36}
                  />

                  {/* Name + Level */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white truncate text-sm">{u.displayName}</span>
                      <LevelBadge level={u.level} size="sm" />
                    </div>
                    <p className="text-xs text-zinc-500">@{u.username}</p>
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">{u.totalXp.toLocaleString()}</p>
                    <p className="text-[10px] text-zinc-500">XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {leaderboard && leaderboard.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 px-4 py-3 border-t border-surface-600">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-surface-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs text-zinc-400">
                Sayfa {page} / {leaderboard.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(leaderboard.totalPages, p + 1))}
                disabled={page >= leaderboard.totalPages}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-surface-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
