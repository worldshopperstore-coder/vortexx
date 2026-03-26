import { create } from 'zustand';
import { notificationService, type INotification } from '@/services/notification.service';

interface NotificationState {
  notifications: INotification[];
  unreadCount: number;
  isOpen: boolean;
  isLoading: boolean;

  open: () => void;
  close: () => void;
  toggle: () => void;

  fetch: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  addNotification: (n: INotification) => void;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isOpen: false,
  isLoading: false,

  open: () => {
    set({ isOpen: true });
    get().fetch();
  },
  close: () => set({ isOpen: false }),
  toggle: () => {
    const open = !get().isOpen;
    set({ isOpen: open });
    if (open) get().fetch();
  },

  async fetch() {
    set({ isLoading: true });
    try {
      const notifications = await notificationService.list();
      const unreadCount = notifications.filter((n: INotification) => !n.read).length;
      set({ notifications, unreadCount, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  async fetchUnreadCount() {
    try {
      const count = await notificationService.unreadCount();
      set({ unreadCount: count });
    } catch { /* ignore */ }
  },

  addNotification(n: INotification) {
    set((s) => ({
      notifications: [n, ...s.notifications],
      unreadCount: s.unreadCount + 1,
    }));
  },

  async markRead(id: string) {
    await notificationService.markRead(id);
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  async markAllRead() {
    await notificationService.markAllRead();
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }));
  },

  async remove(id: string) {
    const n = get().notifications.find((n) => n.id === id);
    await notificationService.remove(id);
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
      unreadCount: n && !n.read ? Math.max(0, s.unreadCount - 1) : s.unreadCount,
    }));
  },

  async clearAll() {
    await notificationService.clearAll();
    set({ notifications: [], unreadCount: 0 });
  },
}));
