'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserX, ShieldAlert } from 'lucide-react';
import { api } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';

interface ServerMember {
  userId: string;
  nickname: string | null;
  isOwner: boolean;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarKey: string | null;
    status: string;
  };
  roles: { id: string; name: string; color: string | null }[];
}

interface MembersTabProps {
  serverId: string;
}

export function MembersTab({ serverId }: MembersTabProps) {
  const qc = useQueryClient();
  const openProfileModal = useUIStore((s) => s.openProfileModal);

  const { data: members = [] } = useQuery<ServerMember[]>({
    queryKey: ['members', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/members`);
      return data.data as ServerMember[];
    },
  });

  const kickMutation = useMutation({
    mutationFn: (userId: string) => api.delete(`/servers/${serverId}/members/${userId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members', serverId] }),
  });

  const banMutation = useMutation({
    mutationFn: (userId: string) => api.post(`/servers/${serverId}/bans/${userId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members', serverId] });
      qc.invalidateQueries({ queryKey: ['bans', serverId] });
    },
  });

  const confirmKick = (member: ServerMember) => {
    if (window.confirm(`${member.user.username} üyeyi sunucudan atmak istiyor musunuz?`)) {
      kickMutation.mutate(member.userId);
    }
  };

  const confirmBan = (member: ServerMember) => {
    if (window.confirm(`${member.user.username} üyeyi sunucudan yasaklamak istiyor musunuz?`)) {
      banMutation.mutate(member.userId);
    }
  };

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">Üyeler — {members.length}</h2>
      <div className="flex flex-col gap-1 max-w-lg">
        {members.map((m) => (
          <div
            key={m.userId}
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors"
          >
            <Avatar
              src={buildStorageUrl(m.user.avatarKey)}
              username={m.user.username}
              size={36}
              onClick={() => openProfileModal(m.userId)}
              className="cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {m.nickname ?? m.user.displayName ?? m.user.username}
              </p>
              <p className="text-xs text-zinc-500">
                {m.user.username}
                {m.isOwner && ' · Sunucu Sahibi'}
              </p>
            </div>
            {!m.isOwner && (
              <div className="hidden group-hover:flex items-center gap-1">
                <button
                  onClick={() => confirmKick(m)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-yellow-500/20 hover:text-yellow-400 transition-colors"
                  title="At"
                >
                  <UserX size={15} />
                </button>
                <button
                  onClick={() => confirmBan(m)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                  title="Yasakla"
                >
                  <ShieldAlert size={15} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
