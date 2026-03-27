import { create } from 'zustand';

interface UIState {
  // Panel visibility
  showMemberList: boolean;
  showSettingsDrawer: boolean;
  showPinsPanel: boolean;
  showSearchPanel: boolean;
  settingsTab: string;

  // Mobile
  mobileSidebarOpen: boolean;
  mobileChannelListOpen: boolean;

  // Active IDs
  activeServerId: string | null;
  activeChannelId: string | null;

  // Typing users: channelId → userId[]
  typingUsers: Record<string, string[]>;

  // Voice
  voiceChannelId: string | null;
  isMuted: boolean;
  isDeafened: boolean;

  // Modals
  createServerModal: boolean;
  editServerModal: string | null;
  profileModal: string | null;
  nitroModal: boolean;
  cosmeticShopModal: boolean;
  createChannelModal: { serverId: string; categoryId: string | null; initialType?: 'TEXT' | 'VOICE' } | null;

  // Actions
  toggleMemberList: () => void;
  toggleSettingsDrawer: (tab?: string) => void;
  togglePinsPanel: () => void;
  toggleSearchPanel: () => void;
  setActiveChannel: (serverId: string | null, channelId: string | null) => void;
  setTyping: (channelId: string, userId: string, isTyping: boolean) => void;
  joinVoice: (channelId: string) => void;
  leaveVoice: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  openProfileModal: (userId: string) => void;
  openEditServerModal: (serverId: string) => void;
  closeModals: () => void;
  openCreateServer: () => void;
  openNitroModal: () => void;
  openCosmeticShop: () => void;
  openCreateChannelModal: (serverId: string, categoryId: string | null, initialType?: 'TEXT' | 'VOICE') => void;
  closeCreateChannelModal: () => void;
  setCosmeticShopModal: (open: boolean) => void;
  // Mobile
  setMobileSidebar: (open: boolean) => void;
  setMobileChannelList: (open: boolean) => void;
  closeMobileOverlays: () => void;
  // Aliases for component compatibility
  setCreateServerModal: (open: boolean) => void;
  setNitroModal: (open: boolean) => void;
  setMuted: (muted: boolean) => void;
  setDeafened: (deafened: boolean) => void;
  setVoiceChannel: (channelId: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  showMemberList: true,
  showSettingsDrawer: false,
  showPinsPanel: false,
  showSearchPanel: false,
  settingsTab: 'my-account',
  mobileSidebarOpen: false,
  mobileChannelListOpen: false,
  activeServerId: null,
  activeChannelId: null,
  typingUsers: {},
  voiceChannelId: null,
  isMuted: false,
  isDeafened: false,
  createServerModal: false,
  editServerModal: null,
  profileModal: null,
  nitroModal: false,
  cosmeticShopModal: false,
  createChannelModal: null,

  toggleMemberList: () => set((s) => ({ showMemberList: !s.showMemberList })),

  togglePinsPanel: () => set((s) => ({ showPinsPanel: !s.showPinsPanel, showSearchPanel: false })),
  toggleSearchPanel: () => set((s) => ({ showSearchPanel: !s.showSearchPanel, showPinsPanel: false })),

  toggleSettingsDrawer: (tab) =>
    set((s) => ({
      showSettingsDrawer: !s.showSettingsDrawer,
      settingsTab: tab ?? s.settingsTab,
    })),

  setActiveChannel: (serverId, channelId) =>
    set({ activeServerId: serverId, activeChannelId: channelId }),

  setTyping: (channelId, userId, isTyping) =>
    set((s) => {
      const current = s.typingUsers[channelId] ?? [];
      const updated = isTyping ? [...new Set([...current, userId])] : current.filter((id) => id !== userId);
      return { typingUsers: { ...s.typingUsers, [channelId]: updated } };
    }),

  joinVoice: (channelId) => set({ voiceChannelId: channelId }),
  leaveVoice: () => set({ voiceChannelId: null, isMuted: false, isDeafened: false }),
  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
  toggleDeafen: () =>
    set((s) => ({ isDeafened: !s.isDeafened, isMuted: !s.isDeafened ? true : s.isMuted })),

  openProfileModal: (userId) => set({ profileModal: userId }),
  openEditServerModal: (serverId) => set({ editServerModal: serverId }),
  closeModals: () =>
    set({ profileModal: null, createServerModal: false, editServerModal: null, nitroModal: false, cosmeticShopModal: false, createChannelModal: null }),
  openCreateChannelModal: (serverId, categoryId, initialType) =>
    set({ createChannelModal: { serverId, categoryId, initialType } }),
  closeCreateChannelModal: () => set({ createChannelModal: null }),
  openCreateServer: () => set({ createServerModal: true }),
  openNitroModal: () => set({ nitroModal: true }),
  openCosmeticShop: () => set({ cosmeticShopModal: true }),
  setCosmeticShopModal: (open) => set({ cosmeticShopModal: open }),
  setMobileSidebar: (open) => set({ mobileSidebarOpen: open, mobileChannelListOpen: false }),
  setMobileChannelList: (open) => set({ mobileChannelListOpen: open, mobileSidebarOpen: false }),
  closeMobileOverlays: () => set({ mobileSidebarOpen: false, mobileChannelListOpen: false }),
  setCreateServerModal: (open) => set({ createServerModal: open }),
  setNitroModal: (open) => set({ nitroModal: open }),
  setMuted: (muted) => set({ isMuted: muted }),
  setDeafened: (deafened) => set({ isDeafened: deafened }),
  setVoiceChannel: (channelId) =>
    set(channelId ? { voiceChannelId: channelId } : { voiceChannelId: null, isMuted: false, isDeafened: false }),
}));
