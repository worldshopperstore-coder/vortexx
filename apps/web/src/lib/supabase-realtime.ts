import { supabase } from './supabase';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';

type ChangeHandler<T extends { [key: string]: any } = { [key: string]: any }> = (payload: RealtimePostgresChangesPayload<T>) => void;

interface ChannelSubscription {
  channel: RealtimeChannel;
  refCount: number;
}

const channels = new Map<string, ChannelSubscription>();

// ── Subscribe to a table's changes (INSERT / UPDATE / DELETE) ──
export function subscribeToTable(
  table: string,
  filter: string | undefined,
  onInsert?: ChangeHandler,
  onUpdate?: ChangeHandler,
  onDelete?: ChangeHandler,
): () => void {
  const key = `${table}:${filter ?? '*'}`;

  if (channels.has(key)) {
    channels.get(key)!.refCount++;
    return () => unsubscribe(key);
  }

  let builder = supabase
    .channel(key)
    .on(
      'postgres_changes' as any,
      {
        event: '*',
        schema: 'public',
        table,
        ...(filter ? { filter } : {}),
      },
      (payload: RealtimePostgresChangesPayload<any>) => {
        if (payload.eventType === 'INSERT' && onInsert) onInsert(payload);
        if (payload.eventType === 'UPDATE' && onUpdate) onUpdate(payload);
        if (payload.eventType === 'DELETE' && onDelete) onDelete(payload);
      },
    );

  const channel = builder.subscribe();

  channels.set(key, { channel, refCount: 1 });

  return () => unsubscribe(key);
}

// ── Subscribe to a specific channel's messages ────────────
export function subscribeToChannelMessages(
  channelId: string,
  onNew: (message: any) => void,
  onEdit?: (message: any) => void,
  onRemove?: (messageId: string) => void,
) {
  return subscribeToTable(
    'messages',
    `channel_id=eq.${channelId}`,
    (payload) => onNew(payload.new),
    onEdit ? (payload) => onEdit(payload.new) : undefined,
    onRemove ? (payload) => onRemove((payload.old as any).id) : undefined,
  );
}

// ── Subscribe to DM room messages ─────────────────────────
export function subscribeToDMMessages(
  roomId: string,
  onNew: (message: any) => void,
  onEdit?: (message: any) => void,
) {
  return subscribeToTable(
    'dm_messages',
    `room_id=eq.${roomId}`,
    (payload) => onNew(payload.new),
    onEdit ? (payload) => onEdit(payload.new) : undefined,
  );
}

// ── Subscribe to user notifications ───────────────────────
export function subscribeToNotifications(
  userId: string,
  onNew: (notification: any) => void,
) {
  return subscribeToTable(
    'notifications',
    `user_id=eq.${userId}`,
    (payload) => onNew(payload.new),
  );
}

// ── Subscribe to voice room presence ──────────────────────
export function subscribeToVoicePresence(
  channelId: string,
  onJoin: (presence: any) => void,
  onLeave?: (presenceId: string) => void,
) {
  return subscribeToTable(
    'voice_room_presences',
    `channel_id=eq.${channelId}`,
    (payload) => onJoin(payload.new),
    undefined,
    onLeave ? (payload) => onLeave((payload.old as any).id) : undefined,
  );
}

// ── Cleanup ───────────────────────────────────────────────
function unsubscribe(key: string) {
  const sub = channels.get(key);
  if (!sub) return;

  sub.refCount--;
  if (sub.refCount <= 0) {
    supabase.removeChannel(sub.channel);
    channels.delete(key);
  }
}

export function unsubscribeAll() {
  for (const [key, sub] of channels) {
    supabase.removeChannel(sub.channel);
  }
  channels.clear();
}
