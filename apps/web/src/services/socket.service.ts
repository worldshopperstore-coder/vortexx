import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import { supabase } from '@/lib/supabase';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

class SocketService {
  private socket: Socket | null = null;
  private voiceSocket: Socket | null = null;
  private typingTimers: Record<string, ReturnType<typeof setTimeout>> = {};

  async connect() {
    if (this.socket?.connected) return;

    // Prefer Supabase session token, fall back to legacy
    let token = useAuthStore.getState().accessToken;
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) token = data.session.access_token;
    } catch { /* use legacy */ }

    this.socket = io(`${SOCKET_URL}/realtime`, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 10_000,
    });

    this.socket.on('connect_error', (err) => {
      console.error('[Socket] connect_error', err.message);
    });
  }

  async connectVoice() {
    if (this.voiceSocket?.connected) return;
    let token = useAuthStore.getState().accessToken;
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) token = data.session.access_token;
    } catch { /* use legacy */ }

    this.voiceSocket = io(`${SOCKET_URL}/voice`, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket'],
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.voiceSocket?.disconnect();
    this.voiceSocket = null;
  }

  on<T = unknown>(event: string, handler: (data: T) => void) {
    this.socket?.on(event, handler);
  }

  off<T = unknown>(event: string, handler: (data: T) => void) {
    this.socket?.off(event, handler);
  }

  emit(event: string, data?: unknown) {
    this.socket?.emit(event, data);
  }

  onVoice<T = unknown>(event: string, handler: (data: T) => void) {
    this.voiceSocket?.on(event, handler);
  }

  offVoice<T = unknown>(event: string, handler: (data: T) => void) {
    this.voiceSocket?.off(event, handler);
  }

  emitVoice(event: string, data?: unknown) {
    this.voiceSocket?.emit(event, data);
  }

  joinChannel(channelId: string) {
    this.socket?.emit('channel:join', { channelId });
  }

  leaveChannel(channelId: string) {
    this.socket?.emit('channel:leave', { channelId });
  }

  startTyping(channelId: string) {
    this.socket?.emit('typing:start', { channelId });

    clearTimeout(this.typingTimers[channelId]);
    this.typingTimers[channelId] = setTimeout(() => {
      this.stopTyping(channelId);
    }, 5_000);
  }

  stopTyping(channelId: string) {
    clearTimeout(this.typingTimers[channelId]);
    delete this.typingTimers[channelId];
    this.socket?.emit('typing:stop', { channelId });
  }

  isConnected() {
    return this.socket?.connected ?? false;
  }

  get raw(): Socket | null {
    return this.socket;
  }

  get rawVoice(): Socket | null {
    return this.voiceSocket;
  }
}

export const socketService = new SocketService();
