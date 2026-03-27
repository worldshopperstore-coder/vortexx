'use client';

import { useQuery } from '@tanstack/react-query';
import { X, Pin } from 'lucide-react';
import { messageService } from '@/services/message.service';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl, formatTimestamp } from '@/lib/utils';
import type { IMessage } from '@/stores/message.store';

interface PinsPanelProps {
  channelId: string;
}

export function PinsPanel({ channelId }: PinsPanelProps) {
  const togglePinsPanel = useUIStore((s) => s.togglePinsPanel);
  const currentUser = useAuthStore((s) => s.user);

  const { data: pins = [], isLoading, refetch } = useQuery({
    queryKey: ['pins', channelId],
    queryFn: () => messageService.getPinnedMessages(channelId),
    enabled: !!channelId,
  });

  const handleUnpin = async (messageId: string) => {
    await messageService.unpinMessage(channelId, messageId);
    refetch();
  };

  return (
    <div className="flex h-full w-80 flex-col border-l border-surface-600 bg-surface-700">
      {/* Header */}
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-surface-600 px-4">
        <div className="flex items-center gap-2">
          <Pin size={16} className="text-zinc-400" />
          <span className="font-semibold text-white text-sm">Sabitlenmiş Mesajlar</span>
        </div>
        <button onClick={togglePinsPanel} className="p-1 text-zinc-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
            <Pin size={32} className="text-zinc-600" />
            <p className="text-sm text-zinc-400">Sabitlenmiş mesaj yok</p>
            <p className="text-xs text-zinc-600">
              Bir mesaja sağ tıklayıp &quot;Pin Message&quot; seçerek sabitleyebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-px p-2">
            {(pins as IMessage[]).map((msg) => (
              <div
                key={msg.id}
                className="group relative rounded-lg bg-surface-800 p-3 hover:bg-surface-600/60 transition-colors"
              >
                <div className="flex items-start gap-2">
                  <Avatar
                    src={buildStorageUrl(msg.author.avatarKey)}
                    username={msg.author.username}
                    size={32}
                    className="flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-white truncate">
                        {msg.author.username}
                      </span>
                      <time className="text-[10px] text-zinc-600">
                        {formatTimestamp(msg.createdAt)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-sm text-zinc-300 break-words line-clamp-4">
                      {msg.content}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnpin(msg.id)}
                  className="absolute right-2 top-2 hidden group-hover:flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 text-[10px] text-red-400 hover:bg-red-500/30 transition-colors"
                >
                  Kaldır
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
