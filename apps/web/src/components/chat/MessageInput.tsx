'use client';

import {
  useRef,
  useState,
  useCallback,
  KeyboardEvent,
  ChangeEvent,
  ClipboardEvent,
} from 'react';
import { Plus, Smile, Gift, Paperclip, X } from 'lucide-react';
import EmojiPicker, { type EmojiClickData, Theme } from 'emoji-picker-react';
import { cn } from '@/lib/utils';
import { formatFileSize } from '@/lib/utils';
import { Tooltip } from '@/components/ui/Tooltip';
import { messageService } from '@/services/message.service';
import { socketService } from '@/services/socket.service';

interface MessageInputProps {
  channelId: string;
  channelName?: string;
  replyTo?: { id: string; username: string; content: string };
  onClearReply?: () => void;
}

const MAX_FILES = 10;
const MAX_FILE_MB = 8;

export function MessageInput({
  channelId,
  channelName,
  replyTo,
  onClearReply,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showEmoji, setShowEmoji] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    socketService.startTyping(channelId);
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

  const send = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed && !files.length) return;
    if (isSending) return;

    setIsSending(true);
    try {
      await messageService.sendMessage(
        channelId,
        { content: trimmed, replyToId: replyTo?.id },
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
