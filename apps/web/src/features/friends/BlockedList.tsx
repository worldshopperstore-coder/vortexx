'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldOff } from 'lucide-react';
import { friendService, BlockedUser } from '@/services/friend.service';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';

export function BlockedList() {
  const qc = useQueryClient();

  const { data: blocked = [] } = useQuery<BlockedUser[]>({
    queryKey: ['blocked-users'],
    queryFn: () => friendService.getBlocked(),
  });

  const unblockMutation = useMutation({
    mutationFn: (userId: string) => friendService.unblockUser(userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['blocked-users'] }),
  });

  if (blocked.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 text-5xl">🚫</div>
        <p className="font-semibold text-white">Engellenen kullanıcı yok</p>
        <p className="mt-1 text-sm text-zinc-400">Engellediğin kişiler burada listelenir.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Engellenenler — {blocked.length}
      </p>
      <div className="flex flex-col gap-1">
        {blocked.map(({ id, blocked: user }) => (
          <div
            key={id}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors"
          >
            <Avatar
              src={buildStorageUrl(user.avatarKey)}
              username={user.username}
              size={40}
              className="opacity-60"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-300">
                {user.displayName ?? user.username}
              </p>
              <p className="text-xs text-zinc-500">
                {user.username}#{user.tag}
              </p>
            </div>
            <button
              onClick={() => unblockMutation.mutate(user.id)}
              className="flex items-center gap-1.5 rounded px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/20 transition-colors"
            >
              <ShieldOff size={14} />
              Engeli Kaldır
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
