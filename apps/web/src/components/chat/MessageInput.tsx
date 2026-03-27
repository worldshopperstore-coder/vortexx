'use client';

import {
  useRef,
  useState,
  useCallback,
  useMemo,
  KeyboardEvent,
  ChangeEvent,
  ClipboardEvent,
} from 'react';
import { Plus, Smile, Gift, Paperclip, X } from 'lucide-react';
import EmojiPicker, { type EmojiClickData, Theme } from 'emoji-picker-react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { formatFileSize } from '@/lib/utils';
import { Tooltip } from '@/components/ui/Tooltip';
import { messageService } from '@/services/message.service';
import { serverService } from '@/services/server.service';
import { socketService } from '@/services/socket.service';

interface MessageInputProps {
  channelId: string;
  channelName?: string;
  serverId?: string;
  replyTo?: { id: string; username: string; content: string };
  onClearReply?: () => void;
}

const MAX_FILES = 10;
const MAX_FILE_MB = 8;

export function MessageInput({
  channelId,
  channelName,
  serverId,
  replyTo,
  onClearReply,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showEmoji, setShowEmoji] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);

  // Fetch server members for mention autocomplete
  const { data: members = [] } = useQuery({
    queryKey: ['members', serverId],
    queryFn: () => serverService.getMembers(serverId!),
    enabled: !!serverId,
  });

  const mentionResults = useMemo(() => {
    if (mentionQuery === null || !members.length) return [];
    const q = mentionQuery.toLowerCase();
    return (members as any[])
      .filter((m: any) => {
        const u = m.user ?? m;
        return u.username?.toLowerCase().includes(q) || u.displayName?.toLowerCase().includes(q);
      })
      .slice(0, 8);
  }, [mentionQuery, members]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    socketService.startTyping(channelId);

    // Detect @mention
    const cursor = e.target.selectionStart ?? val.length;
    const textBeforeCursor = val.slice(0, cursor);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);
    if (mentionMatch && serverId) {
      setMentionQuery(mentionMatch[1]);
      setMentionIndex(0);
    } else {
      setMentionQuery(null);
    }

    // Auto-resize
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 240)}px`;
  };

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return;
    const valid = Array.from(incoming).filter((f) => f.size <= MAX_FILE_MB * 1024 * 1024);
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_FILES));
  }, []);

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      addFiles(e.clipboardData.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handleEmojiSelect = (emoji: EmojiClickData) => {
    setContent((c) => c + emoji.emoji);
    setShowEmoji(false);
    textareaRef.current?.focus();
  };

  const selectMention = useCallback((member: any) => {
    const user = member.user ?? member;
    const ta = textareaRef.current;
    if (!ta) return;

    const cursor = ta.selectionStart ?? content.length;
    const before = content.slice(0, cursor);
    const after = content.slice(cursor);
    const mentionStart = before.lastIndexOf('@');
    const newContent = before.slice(0, mentionStart) + `<@${user.id}> ` + after;
    setContent(newContent);
    setMentionQuery(null);

    // Focus and move cursor
    setTimeout(() => {
      ta.focus();
      const pos = mentionStart + `<@${user.id}> `.length;
      ta.setSelectionRange(pos, pos);
    }, 0);
  }, [content]);

  const send = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed && !files.length) return;
    if (isSending) return;

    // Extract mentioned user IDs from <@userId> patterns
    const mentionedUserIds: string[] = [];
    const mentionRegex = /<@([a-z0-9_-]+)>/gi;
    let m: RegExpExecArray | null;
    while ((m = mentionRegex.exec(trimmed)) !== null) {
      mentionedUserIds.push(m[1]);
    }

    setIsSending(true);
    try {
      await messageService.sendMessage(
        channelId,
        { content: trimmed, replyToId: replyTo?.id, mentionedUserIds: mentionedUserIds.length ? mentionedUserIds : undefined },
        files.length ? files : undefined,
      );
      setContent('');
      setFiles([]);
      onClearReply?.();
      socketService.stopTyping(channelId);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err) {
      console.error('[MessageInput] send failed', err);
    } finally {
      setIsSending(false);
    }
  }, [content, files, isSending, channelId, replyTo, onClearReply]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Mention navigation
    if (mentionQuery !== null && mentionResults.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % mentionResults.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex((i) => (i - 1 + mentionResults.length) % mentionResults.length);
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        selectMention(mentionResults[mentionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        setMentionQuery(null);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div
      className="flex-shrink-0 px-4 pb-4"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {/* Reply banner */}
      {replyTo && (
        <div className="mb-1 flex items-center gap-2 rounded-t-lg bg-surface-600 px-3 py-1.5 text-sm text-zinc-400">
          <span>
            Replying to{' '}
            <span className="font-semibold text-white">{replyTo.username}</span>:{' '}
            <span className="truncate">{replyTo.content.slice(0, 60)}</span>
          </span>
          <button onClick={onClearReply} className="ml-auto hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
      )}

      {/* File previews */}
      {files.length > 0 && (
        <div className="mb-1 flex flex-wrap gap-2 rounded-t-lg bg-surface-600 p-2">
          {files.map((f, i) => (
            <div
              key={i}
              className="group relative flex items-center gap-2 rounded bg-surface-700 px-2 py-1"
            >
              <span className="max-w-[120px] truncate text-xs text-white">{f.name}</span>
              <span className="text-[10px] text-zinc-500">{formatFileSize(f.size)}</span>
              <button
                onClick={() => removeFile(i)}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Mention autocomplete */}
      {mentionQuery !== null && mentionResults.length > 0 && (
        <div className="mb-1 rounded-lg border border-surface-600 bg-surface-800 py-1 shadow-xl">
          {mentionResults.map((member: any, i: number) => {
            const user = member.user ?? member;
            return (
              <button
                key={user.id}
                onClick={() => selectMention(member)}
                className={cn(
                  'flex w-full items-center gap-2 px-3 py-1.5 text-sm transition-colors',
                  i === mentionIndex ? 'bg-brand-500/20 text-white' : 'text-zinc-300 hover:bg-surface-600',
                )}
              >
                <div className="h-6 w-6 rounded-full bg-surface-500 flex items-center justify-center text-[10px] text-white font-bold">
                  {(user.displayName ?? user.username)?.[0]?.toUpperCase() ?? '?'}
                </div>
                <span className="font-medium">{user.displayName ?? user.username}</span>
                <span className="text-xs text-zinc-500">@{user.username}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Input box */}
      <div
        className={cn(
          'flex items-end gap-2 rounded-lg bg-surface-600 px-3 py-2',
          (replyTo || files.length) && 'rounded-t-none',
        )}
      >
        <Tooltip content="Attach Files" side="top">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mb-1 flex-shrink-0 text-zinc-400 hover:text-white transition-colors"
          >
            <Paperclip size={20} />
          </button>
        </Tooltip>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          accept="image/*,video/*,audio/*,.pdf,.txt,.zip,.rar"
          onChange={(e) => addFiles(e.target.files)}
        />

        <textarea
          ref={textareaRef}
          rows={1}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={`Message #${channelName ?? '...'}`}
          disabled={isSending}
          className={cn(
            'flex-1 resize-none bg-transparent text-sm text-white placeholder-zinc-500 outline-none',
            'max-h-60 overflow-y-auto scrollbar-thin',
            isSending && 'opacity-50',
          )}
        />

        <div className="relative flex-shrink-0">
          <Tooltip content="Emoji" side="top">
            <button
              onClick={() => setShowEmoji((v) => !v)}
              className="mb-1 text-zinc-400 hover:text-white transition-colors"
            >
              <Smile size={20} />
            </button>
          </Tooltip>

          {showEmoji && (
            <div className="absolute bottom-10 right-0 z-50">
              <EmojiPicker
                theme={Theme.DARK}
                onEmojiClick={handleEmojiSelect}
                height={400}
                width={320}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
