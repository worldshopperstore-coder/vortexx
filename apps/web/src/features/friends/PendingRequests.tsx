'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { friendService, FriendRequest } from '@/services/friend.service';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';

export function PendingRequests() {
  const qc = useQueryClient();

  const { data: pending = [] } = useQuery<FriendRequest[]>({
    queryKey: ['friend-requests-pending'],
    queryFn: () => friendService.getPendingRequests(),
  });

  const { data: sent = [] } = useQuery<FriendRequest[]>({
    queryKey: ['friend-requests-sent'],
    queryFn: () => friendService.getSentRequests(),
  });

  const acceptMutation = useMutation({
    mutationFn: (id: string) => friendService.acceptRequest(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['friend-requests-pending'] });
      qc.invalidateQueries({ queryKey: ['friends'] });
    },
  });

  const declineMutation = useMutation({
    mutationFn: (id: string) => friendService.declineRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['friend-requests-pending'] }),
  });

  if (pending.length === 0 && sent.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 text-5xl">📬</div>
        <p className="font-semibold text-white">Bekleyen istek yok</p>
        <p className="mt-1 text-sm text-zinc-400">
          Bir arkadaştan istek aldığında burada görünür.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {pending.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Gelen İstekler — {pending.length}
          </p>
          <div className="flex flex-col gap-1">
            {pending.map((req) => (
              <div key={req.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors">
                <Avatar
                  src={buildStorageUrl(req.sender.avatarKey)}
                  username={req.sender.username}
                  size={40}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {req.sender.displayName ?? req.sender.username}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {req.sender.username}#{req.sender.tag} · Gelen Arkadaşlık İsteği
                  </p>
                </div>
                <button
                  onClick={() => acceptMutation.mutate(req.id)}
                  className="rounded-full p-2 bg-green-500/20 hover:bg-green-500/40 text-green-400 transition-colors"
                  title="Kabul Et"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={() => declineMutation.mutate(req.id)}
                  className="rounded-full p-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-colors"
                  title="Reddet"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sent.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Gönderilen İstekler — {sent.length}
          </p>
          <div className="flex flex-col gap-1">
            {sent.map((req) => (
              <div key={req.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors">
                <Avatar
                  src={buildStorageUrl(req.receiver.avatarKey)}
                  username={req.receiver.username}
                  size={40}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">
                    {req.receiver.displayName ?? req.receiver.username}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {req.receiver.username}#{req.receiver.tag} · Gönderilen İstek
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
