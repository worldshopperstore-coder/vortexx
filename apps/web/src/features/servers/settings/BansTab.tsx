'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldOff } from 'lucide-react';
import { api } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';

interface BannedEntry {
  id: string;
  reason: string | null;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarKey: string | null;
  };
}

interface BansTabProps {
  serverId: string;
}

export function BansTab({ serverId }: BansTabProps) {
  const qc = useQueryClient();

  const { data: bans = [] } = useQuery<BannedEntry[]>({
    queryKey: ['bans', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/bans`);
      return data.data as BannedEntry[];
    },
  });

  const unbanMutation = useMutation({
    mutationFn: (userId: string) => api.delete(`/servers/${serverId}/bans/${userId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bans', serverId] }),
  });

  if (bans.length === 0) {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold text-white">Yasaklamalar</h2>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="font-semibold text-white">Yasaklanmış üye yok</p>
          <p className="mt-1 text-sm text-zinc-400">Yasaklanan üyeler burada görünür.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">Yasaklamalar — {bans.length}</h2>
      <div className="flex flex-col gap-1 max-w-lg">
        {bans.map((ban) => (
          <div
            key={ban.id}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors"
          >
            <Avatar
              src={buildStorageUrl(ban.user.avatarKey)}
              username={ban.user.username}
              size={36}
              className="opacity-60"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-300">
                {ban.user.displayName ?? ban.user.username}
              </p>
              {ban.reason && (
                <p className="text-xs text-zinc-500">Sebep: {ban.reason}</p>
              )}
            </div>
            <button
              onClick={() => unbanMutation.mutate(ban.user.id)}
              className="flex items-center gap-1.5 rounded px-3 py-1.5 text-sm text-zinc-400 hover:bg-green-500/20 hover:text-green-400 transition-colors"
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
