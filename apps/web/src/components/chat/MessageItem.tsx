'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MoreHorizontal, Reply, Edit2, Trash2, Pin, Smile, BadgeCheck, MessageSquare } from 'lucide-react';
import { cn, formatTimestamp, formatFileSize, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { ContextMenu, ContextMenuItem } from '@/components/ui/ContextMenu';
import { Tooltip } from '@/components/ui/Tooltip';
import { PremiumName } from '@/features/premium/PremiumName';
import { LevelBadge } from '@/components/ui/LevelBadge';
import { messageService } from '@/services/message.service';
import { useUIStore } from '@/stores/ui.store';
import type { IMessage } from '@/stores/message.store';

interface MessageItemProps {
  message: IMessage;
  isOwn: boolean;
  onReply?: (message: IMessage) => void;
  onStartThread?: (message: IMessage) => void;
}

function Attachment({ att }: { att: IMessage['attachments'][0] }) {
  const isImage = att.mimeType.startsWith('image/');

  if (isImage) {
    return (
      <div className="mt-1 max-w-xs overflow-hidden rounded-lg">
        <Image
          src={att.url}
          alt={att.filename}
          width={320}
          height={240}
          className="object-contain rounded-lg"
          unoptimized
        />
      </div>
    );
  }

  return (
    <a
      href={att.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1 flex items-center gap-2 rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 hover:border-brand-500 transition-colors"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded bg-brand-500 text-white text-xs font-bold">
        {att.filename.split('.').pop()?.toUpperCase() ?? 'FILE'}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-blue-400">{att.filename}</p>
        <p className="text-xs text-zinc-500">{formatFileSize(att.size)}</p>
      </div>
    </a>
  );
}

function Reaction({
  emoji,
  count,
  hasReacted,
  onToggle,
}: {
  emoji: string;
  count: number;
  hasReacted: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-sm transition-colors border',
        hasReacted
          ? 'border-brand-500 bg-brand-500/20 text-white'
          : 'border-surface-600 bg-surface-800 text-zinc-400 hover:border-brand-400 hover:bg-brand-500/10',
      )}
    >
      <span>{emoji}</span>
      <span className="text-xs font-medium">{count}</span>
    </button>
  );
}

export function MessageItem({ message, isOwn, onReply, onStartThread }: MessageItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const openProfileModal = useUIStore((s) => s.openProfileModal);

  if (message.isDeleted) {
    return (
      <div className="group px-4 py-1">
        <p className="text-sm italic text-zinc-600">Message deleted.</p>
      </div>
    );
  }

  const contextMenuItems: (ContextMenuItem | { separator: true })[] = [
    {
      label: 'Reply',
      icon: <Reply size={14} />,
      onClick: () => onReply?.(message),
    },
    ...(isOwn
      ? [
          {
            label: 'Edit Message',
            icon: <Edit2 size={14} />,
            onClick: () => setIsEditing(true),
          } satisfies ContextMenuItem,
        ]
      : []),
    { separator: true as const },
    {
      label: message.isPinned ? 'Unpin Message' : 'Pin Message',
      icon: <Pin size={14} />,
      onClick: () =>
        message.isPinned
          ? messageService.unpinMessage(message.channelId, message.id)
          : messageService.pinMessage(message.channelId, message.id),
    },
    {
      label: 'Start Thread',
      icon: <MessageSquare size={14} />,
      onClick: () => onStartThread?.(message),
    },
    { separator: true as const },
    ...(isOwn
      ? [
          {
            label: 'Delete Message',
            icon: <Trash2 size={14} />,
            variant: 'danger' as const,
            onClick: () => messageService.deleteMessage(message.channelId, message.id),
          } satisfies ContextMenuItem,
        ]
      : []),
  ];

  const saveEdit = async () => {
    if (!editContent.trim() || editContent === message.content) {
      setIsEditing(false);
      return;
    }
    await messageService.editMessage(message.channelId, message.id, editContent.trim());
    setIsEditing(false);
  };

  return (
    <ContextMenu trigger={
      <div className={cn('group relative flex gap-3 px-4 py-1 hover:bg-surface-600/40 transition-colors rounded')}>
        {/* Reply indicator */}
        {message.replyToId && (
          <div className="col-span-full mb-0.5 ml-12 flex items-center gap-1.5 text-xs text-zinc-500">
            <Reply size={10} />
            <span>Replied to a message</span>
          </div>
        )}

        <Avatar
          src={buildStorageUrl(message.author.avatarKey)}
          username={message.author.username}
          size={40}
          className="flex-shrink-0 mt-0.5 cursor-pointer"
          onClick={() => openProfileModal(message.author.id)}
        />

        <div className="flex min-w-0 flex-col">
          {/* Author + timestamp */}
          <div className="flex items-center gap-2">
            <PremiumName
              name={message.author.username}
              premiumTier={
                message.author.premiumTier >= 2 ? 'VORTEX_ULTRA'
                : message.author.premiumTier >= 1 ? 'VORTEX_PLUS'
                : 'NONE'
              }
              tag={message.author.tag}
              className={cn('text-sm', isOwn ? 'text-brand-400' : 'text-white')}
              onClick={() => openProfileModal(message.author.id)}
            />
            {message.author.isVerified && (
              <Tooltip content="Doğrulanmış">
                <BadgeCheck size={14} className="text-brand-400 shrink-0" />
              </Tooltip>
            )}
            {(message.author.level ?? 0) > 0 && (
              <LevelBadge level={message.author.level ?? 1} size="sm" />
            )}
            <time className="text-[11px] text-zinc-600">
              {formatTimestamp(message.createdAt)}
            </time>
            {message.updatedAt !== message.createdAt && (
              <span className="text-[10px] text-zinc-600 italic">(edited)</span>
            )}
          </div>

          {/* Content */}
          {isEditing ? (
            <div className="mt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); }
                  if (e.key === 'Escape') { setIsEditing(false); setEditContent(message.content); }
                }}
                className="vortex-input w-full resize-none text-sm"
                rows={2}
                autoFocus
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Press Enter to save · Esc to cancel
              </p>
            </div>
          ) : (
            <div
              className="message-content text-sm text-zinc-200 whitespace-pre-wrap break-words"
              dangerouslySetInnerHTML={{ __html: parseContent(message.content) }}
            />
          )}

          {/* Attachments */}
          {message.attachments.map((att) => (
            <Attachment key={att.id} att={att} />
          ))}

          {/* Reactions */}
          {message.reactions.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {message.reactions.map((r) => (
                <Reaction
                  key={r.emoji}
                  emoji={r.emoji}
                  count={r.count}
                  hasReacted={r.hasReacted}
                  onToggle={() =>
                    r.hasReacted
                      ? messageService.removeReaction(message.channelId, message.id, r.emoji)
                      : messageService.addReaction(message.channelId, message.id, r.emoji)
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Hover actions */}
        <div className="absolute right-4 top-0 -translate-y-1/2 hidden group-hover:flex items-center gap-0.5 rounded-lg border border-surface-600 bg-surface-800 px-1 py-0.5 shadow-lg">
          <Tooltip content="Add Reaction" side="top">
            <button className="p-1 text-zinc-400 hover:text-white transition-colors rounded hover:bg-surface-600">
              <Smile size={16} />
            </button>
          </Tooltip>
          <Tooltip content="Reply" side="top">
            <button
              onClick={() => onReply?.(message)}
              className="p-1 text-zinc-400 hover:text-white transition-colors rounded hover:bg-surface-600"
            >
              <Reply size={16} />
            </button>
          </Tooltip>
          <Tooltip content="More" side="top">
            <button className="p-1 text-zinc-400 hover:text-white transition-colors rounded hover:bg-surface-600">
              <MoreHorizontal size={16} />
            </button>
          </Tooltip>
        </div>
      </div>
    } items={contextMenuItems} />
  );
}

function parseContent(content: string): string {
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<u>$1</u>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/<@([a-z0-9_-]+)>/gi, '<span class="mention">@$1</span>')
    .replace(/<#([a-z0-9_-]+)>/gi, '<span class="channel-mention">#$1</span>')
    .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:underline">$1</a>');
}
