'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, BellOff, CheckCheck, Trash2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useNotificationStore } from '@/stores/notification.store';
import { useAuthStore } from '@/stores/auth.store';
import { useSocket } from '@/hooks/use-socket';
import NotificationItem from './NotificationItem';
import type { INotification } from '@/services/notification.service';

export default function NotificationDropdown() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const {
    notifications, unreadCount, isOpen, isLoading,
    toggle, close, fetchUnreadCount, addNotification,
    markRead, markAllRead, remove, clearAll,
  } = useNotificationStore();

  const panelRef = useRef<HTMLDivElement>(null);

  // Fetch unread count on mount
  useEffect(() => {
    if (user) fetchUnreadCount();
  }, [user]);

  // Socket: real-time notification
  useSocket<{ notification: INotification }>('notification:new', (payload) => {
    if (payload?.notification) addNotification(payload.notification);
  });

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, close]);

  const handleClick = (n: INotification) => {
    if (!n.read) markRead(n.id);
    if (n.linkUrl) {
      router.push(n.linkUrl);
      close();
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Button */}
      <button
        onClick={toggle}
        className={cn(
          'relative flex h-8 w-8 items-center justify-center rounded transition-colors',
          isOpen
            ? 'bg-brand-500/20 text-brand-400'
            : 'text-zinc-400 hover:text-white hover:bg-surface-600',
        )}
        title="Bildirimler"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="fixed left-[76px] bottom-[12px] w-[360px] max-h-[420px] bg-surface-600 border border-surface-400/40 rounded-xl shadow-2xl overflow-hidden z-[9999] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-500/50">
              <h3 className="text-sm font-semibold text-surface-100">Bildirimler</h3>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="p-1.5 rounded-md hover:bg-surface-500/50 text-surface-300 hover:text-success transition-colors"
                    title="Tümünü okundu işaretle"
                  >
                    <CheckCheck size={16} />
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="p-1.5 rounded-md hover:bg-surface-500/50 text-surface-300 hover:text-danger transition-colors"
                    title="Tümünü temizle"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              {isLoading && notifications.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={24} className="animate-spin text-surface-400" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-surface-400">
                  <BellOff size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">Bildirim yok</p>
                </div>
              ) : (
                <div className="divide-y divide-surface-500/30">
                  {notifications.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onMarkRead={markRead}
                      onRemove={remove}
                      onClick={handleClick}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
