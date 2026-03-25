'use client';

import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
  UserPlus, Users, Mail, AtSign, MessageSquare,
  Heart, Shield, Crown, X, Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { INotification } from '@/services/notification.service';

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  FRIEND_REQUEST: { icon: UserPlus, color: 'text-brand-400' },
  FRIEND_ACCEPTED: { icon: Users, color: 'text-success' },
  SERVER_INVITE: { icon: Mail, color: 'text-brand-400' },
  MENTION: { icon: AtSign, color: 'text-warning' },
  REPLY: { icon: MessageSquare, color: 'text-brand-300' },
  REACTION: { icon: Heart, color: 'text-danger' },
  SYSTEM: { icon: Shield, color: 'text-surface-200' },
  PREMIUM: { icon: Crown, color: 'text-gold-400' },
};

interface Props {
  notification: INotification;
  onMarkRead: (id: string) => void;
  onRemove: (id: string) => void;
  onClick?: (n: INotification) => void;
}

export default function NotificationItem({ notification, onMarkRead, onRemove, onClick }: Props) {
  const config = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.SYSTEM;
  const Icon = config.icon;

  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale: tr,
  });

  return (
    <div
      onClick={() => onClick?.(notification)}
      className={cn(
        'group relative flex items-start gap-3 px-4 py-3 transition-colors cursor-pointer',
        notification.read
          ? 'bg-transparent hover:bg-surface-500/30'
          : 'bg-brand-500/5 hover:bg-brand-500/10',
      )}
    >
      {/* Unread dot */}
      {!notification.read && (
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-brand-400" />
      )}

      {/* Icon */}
      <div className={cn('mt-0.5 shrink-0', config.color)}>
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-surface-100 font-medium leading-snug line-clamp-1">
          {notification.title}
        </p>
        <p className="text-xs text-surface-300 leading-snug mt-0.5 line-clamp-2">
          {notification.body}
        </p>
        <span className="text-[10px] text-surface-400 mt-1 block">{timeAgo}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5">
        {!notification.read && (
          <button
            onClick={(e) => { e.stopPropagation(); onMarkRead(notification.id); }}
            className="p-1 rounded hover:bg-surface-400/40 text-surface-300 hover:text-success"
            title="Okundu işaretle"
          >
            <Check size={14} />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(notification.id); }}
          className="p-1 rounded hover:bg-surface-400/40 text-surface-300 hover:text-danger"
          title="Sil"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
