import { create } from 'zustand';
import type { GameActivityType, PartyStatus, IGameActivity } from '@vortex/types';

interface ActivityState {
  // Current user's activity
  activity: IGameActivity | null;
  partyStatus: PartyStatus;

  // Other users' activities: userId → activity
  userActivities: Record<string, IGameActivity | null>;
  userPartyStatuses: Record<string, PartyStatus>;

  // Actions
  setActivity: (activity: IGameActivity | null) => void;
  setPartyStatus: (status: PartyStatus) => void;
  setUserActivity: (userId: string, activity: IGameActivity | null) => void;
  setUserPartyStatus: (userId: string, status: PartyStatus) => void;
  clearActivity: () => void;

  // Helpers
  startPlaying: (name: string, details?: string, imageUrl?: string) => void;
}

export const useActivityStore = create<ActivityState>((set) => ({
  activity: null,
  partyStatus: 'NONE' as PartyStatus,
  userActivities: {},
  userPartyStatuses: {},

  setActivity: (activity) => set({ activity }),

  setPartyStatus: (status) => set({ partyStatus: status }),

  setUserActivity: (userId, activity) =>
    set((s) => ({
      userActivities: { ...s.userActivities, [userId]: activity },
    })),

  setUserPartyStatus: (userId, status) =>
    set((s) => ({
      userPartyStatuses: { ...s.userPartyStatuses, [userId]: status },
    })),

  clearActivity: () => set({ activity: null, partyStatus: 'NONE' as PartyStatus }),

  startPlaying: (name, details, imageUrl) =>
    set({
      activity: {
        type: 'PLAYING' as GameActivityType,
        name,
        details,
        largeImageUrl: imageUrl,
        startedAt: new Date().toISOString(),
      },
    }),
}));
