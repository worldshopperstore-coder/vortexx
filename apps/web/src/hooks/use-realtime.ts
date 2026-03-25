'use client';

import { useEffect } from 'react';
import {
  subscribeToChannelMessages,
  subscribeToDMMessages,
  subscribeToNotifications,
} from '@/lib/supabase-realtime';

/**
 * Subscribe to Supabase Realtime for channel messages.
 * Complements Socket.IO for typing/presence events.
 */
export function useRealtimeMessages(
  channelId: string | null,
  onNew: (msg: any) => void,
  onEdit?: (msg: any) => void,
  onRemove?: (msgId: string) => void,
) {
  useEffect(() => {
    if (!channelId) return;
    const unsub = subscribeToChannelMessages(channelId, onNew, onEdit, onRemove);
    return unsub;
  }, [channelId]);
}

/**
 * Subscribe to Supabase Realtime for DM messages.
 */
export function useRealtimeDM(
  roomId: string | null,
  onNew: (msg: any) => void,
  onEdit?: (msg: any) => void,
) {
  useEffect(() => {
    if (!roomId) return;
    const unsub = subscribeToDMMessages(roomId, onNew, onEdit);
    return unsub;
  }, [roomId]);
}

/**
 * Subscribe to Supabase Realtime for user notifications.
 */
export function useRealtimeNotifications(
  userId: string | null,
  onNew: (notification: any) => void,
) {
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeToNotifications(userId, onNew);
    return unsub;
  }, [userId]);
}
