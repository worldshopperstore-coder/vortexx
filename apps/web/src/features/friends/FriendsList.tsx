'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserMinus, MessageSquare } from 'lucide-react';
import { friendService, Friend } from '@/services/friend.service';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';

export function FriendsList() {
  const qc = useQueryClient();
  const openProfileModal = useUIStore((s) => s.openProfileModal);
  const router = useRouter();

  const { data: friends = [], isLoading } = useQuery<Friend[]>({
    queryKey: ['friends'],
    queryFn: () => friendService.getFriends(),
  });

  const removeMutation = useMutation({
    mutationFn: (friendId: string) => friendService.removeFriend(friendId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['friends'] }),
  });

  const openDM = async (userId: string) => {
    const { data } = await api.post<{ data: { id: string } }>('/dm', { recipientId: userId });
    router.push(`/channels/me/${data.data.id}`);
  };

  if (isLoading) {
    return <div className="text-sm text-zinc-500 p-4">Yükleniyor…</div>;
  }

  if (friends.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 text-5xl">👥</div>
        <p className="font-semibold text-white">Henüz arkadaşın yok</p>
        <p className="mt-1 text-sm text-zinc-400">
          Arkadaş eklemek için kullanıcı adı#etiket yazın.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Online veya toplam — {friends.length}
      </p>
      <div className="flex flex-col gap-1">
        {friends.map(({ id, friend }) => (
          <div
            key={id}
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors cursor-pointer"
            onClick={() => openProfileModal(friend.id)}
          >
            <Avatar
              src={buildStorageUrl(friend.avatarKey)}
              username={friend.username}
              size={40}
              status={friend.status as 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE'}
              showStatus
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {friend.displayName ?? friend.username}
              </p>
              <p className="text-xs text-zinc-500">
                {friend.username}#{friend.tag}
              </p>
            </div>
            <div className="hidden group-hover:flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); openDM(friend.id); }}
                className="rounded-full p-2 hover:bg-surface-600 text-zinc-400 hover:text-white transition-colors"
                title="Mesaj Gönder"
              >
                <MessageSquare size={16} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); removeMutation.mutate(friend.id); }}
                className="rounded-full p-2 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors"
                title="Arkadaşlıktan Çıkar"
              >
                <UserMinus size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
