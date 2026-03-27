'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  X,
  MessageSquare,
  Lock,
  Archive,
  Send,
  Hash,
} from 'lucide-react';
import { cn, formatTimestamp, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { threadService, IThread } from '@/services/thread.service';
import { useAuthStore } from '@/stores/auth.store';
import { useSocket } from '@/hooks/use-socket';

interface ThreadPanelProps {
  channelId: string;
  threadId: string | null;
  onClose: () => void;
  onSelectThread: (threadId: string) => void;
}

export function ThreadPanel({ channelId, threadId, onClose, onSelectThread }: ThreadPanelProps) {
  if (threadId) {
    return <ThreadView threadId={threadId} onClose={onClose} onBack={() => onSelectThread('')} />;
  }
  return <ThreadList channelId={channelId} onClose={onClose} onSelectThread={onSelectThread} />;
}

// ── Thread List ──────────────────────────────────────────
function ThreadList({
  channelId,
  onClose,
  onSelectThread,
}: {
  channelId: string;
  onClose: () => void;
  onSelectThread: (threadId: string) => void;
}) {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContent, setNewContent] = useState('');

  const { data: threads = [], isLoading } = useQuery({
    queryKey: ['threads', channelId],
    queryFn: () => threadService.getThreads(channelId),
    enabled: !!channelId,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      threadService.createThread(channelId, {
        name: newName.trim(),
        content: newContent.trim() || undefined,
      }),
    onSuccess: (thread) => {
      queryClient.invalidateQueries({ queryKey: ['threads', channelId] });
      setShowCreate(false);
      setNewName('');
      setNewContent('');
      onSelectThread(thread.id);
    },
  });

  // Real-time thread updates
  useSocket<IThread>('thread:create', () => {
    queryClient.invalidateQueries({ queryKey: ['threads', channelId] });
  });

  return (
    <div className="flex h-full w-80 flex-col border-l border-surface-600 bg-surface-700">
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-surface-600 px-4">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-zinc-400" />
          <span className="font-semibold text-white text-sm">Thread&apos;ler</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="rounded bg-brand-500 px-2 py-0.5 text-xs text-white hover:bg-brand-600 transition-colors"
          >
            Yeni
          </button>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="border-b border-surface-600 p-3 space-y-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Thread adı..."
            className="vortex-input w-full text-sm"
            autoFocus
          />
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="İlk mesaj (opsiyonel)..."
            className="vortex-input w-full text-sm resize-none"
            rows={2}
          />
          <button
            onClick={() => createMutation.mutate()}
            disabled={!newName.trim() || createMutation.isPending}
            className="w-full rounded bg-brand-500 py-1.5 text-xs font-medium text-white hover:bg-brand-600 disabled:opacity-50 transition-colors"
          >
            {createMutation.isPending ? 'Oluşturuluyor...' : 'Thread Oluştur'}
          </button>
        </div>
      )}

      {/* Thread list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
            <MessageSquare size={32} className="text-zinc-600" />
            <p className="text-sm text-zinc-400">Henüz thread yok</p>
            <p className="text-xs text-zinc-600">Yeni bir thread oluşturarak tartışma başlatın.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-px p-2">
            {threads.map((thread: IThread) => (
              <button
                key={thread.id}
                onClick={() => onSelectThread(thread.id)}
                className="flex items-start gap-2 rounded-lg bg-surface-800 p-3 text-left hover:bg-surface-600/60 transition-colors w-full"
              >
                <Hash size={16} className="text-zinc-500 mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-white truncate">{thread.name}</span>
                    {thread.isLocked && <Lock size={12} className="text-zinc-500" />}
                    {thread.isArchived && <Archive size={12} className="text-zinc-500" />}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-zinc-500">
                      {thread.creator.username} · {thread.messageCount} mesaj
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Thread View (messages) ───────────────────────────────
function ThreadView({
  threadId,
  onClose,
  onBack,
}: {
  threadId: string;
  onClose: () => void;
  onBack: () => void;
}) {
  const currentUser = useAuthStore((s) => s.user);
  const [content, setContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: thread } = useQuery({
    queryKey: ['thread', threadId],
    queryFn: () => threadService.getThread(threadId),
    enabled: !!threadId,
  });

  const { data: messagesData, isLoading } = useQuery({
    queryKey: ['threadMessages', threadId],
    queryFn: () => threadService.getThreadMessages(threadId),
    enabled: !!threadId,
  });

  const messages = messagesData?.messages ?? [];

  const sendMutation = useMutation({
    mutationFn: (text: string) => threadService.sendThreadMessage(threadId, text),
    onSuccess: () => {
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['threadMessages', threadId] });
      queryClient.invalidateQueries({ queryKey: ['thread', threadId] });
    },
  });

  // Real-time thread messages
  useSocket<{ threadId: string; message: any }>('thread:message:create', (payload) => {
    if (payload.threadId === threadId) {
      queryClient.invalidateQueries({ queryKey: ['threadMessages', threadId] });
      queryClient.invalidateQueries({ queryKey: ['thread', threadId] });
    }
  });

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = useCallback(() => {
    const trimmed = content.trim();
    if (!trimmed || sendMutation.isPending) return;
    sendMutation.mutate(trimmed);
  }, [content, sendMutation]);

  return (
    <div className="flex h-full w-80 flex-col border-l border-surface-600 bg-surface-700">
      {/* Header */}
      <div className="flex h-12 flex-shrink-0 items-center gap-2 border-b border-surface-600 px-3">
        <button onClick={onBack} className="p-1 text-zinc-400 hover:text-white transition-colors text-xs">
          ←
        </button>
        <Hash size={16} className="text-zinc-400 flex-shrink-0" />
        <span className="font-semibold text-white text-sm truncate flex-1">
          {thread?.name ?? 'Thread'}
        </span>
        {thread?.isLocked && <Lock size={14} className="text-zinc-500" />}
        <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center p-4">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-zinc-500 py-4">Henüz mesaj yok</p>
        ) : (
          messages.map((msg: any) => (
            <div key={msg.id} className="flex gap-2">
              <Avatar
                src={buildStorageUrl(msg.author?.avatarKey)}
                username={msg.author?.username ?? '?'}
                size={28}
                className="flex-shrink-0 mt-0.5"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-white">{msg.author?.username}</span>
                  <time className="text-[10px] text-zinc-600">{formatTimestamp(msg.createdAt)}</time>
                </div>
                <p className="text-sm text-zinc-300 break-words">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!thread?.isLocked && !thread?.isArchived && (
        <div className="flex-shrink-0 border-t border-surface-600 p-3">
          <div className="flex items-center gap-2 rounded-lg bg-surface-600 px-3 py-2">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Mesaj gönder..."
              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              disabled={sendMutation.isPending}
            />
            <button
              onClick={handleSend}
              disabled={!content.trim() || sendMutation.isPending}
              className="text-zinc-400 hover:text-brand-400 disabled:opacity-30 transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
