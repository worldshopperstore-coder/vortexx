'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { socketService } from '@/services/socket.service';
import { useUIStore } from '@/stores/ui.store';
import { useVoiceSocket } from './use-socket';

interface VoiceParticipant {
  userId: string;
  username: string;
  avatarKey: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  stream?: MediaStream;
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function useVoice(channelId: string | null) {
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const { isMuted, isDeafened, setVoiceChannel } = useUIStore();

  const createPeer = useCallback(
    (targetUserId: string, initiator: boolean): RTCPeerConnection => {
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

      pc.onicecandidate = ({ candidate }) => {
        if (candidate) {
          socketService.emitVoice('voice:signal', {
            targetUserId,
            signal: { type: 'candidate', candidate },
          });
        }
      };

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        setParticipants((prev) =>
          prev.map((p) => (p.userId === targetUserId ? { ...p, stream: remoteStream } : p)),
        );
      };

      localStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      if (initiator) {
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            socketService.emitVoice('voice:signal', {
              targetUserId,
              signal: { type: 'offer', sdp: pc.localDescription },
            });
          });
      }

      return pc;
    },
    [],
  );

  const joinVoice = useCallback(
    async (id: string) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        localStreamRef.current = stream;
        if (isMuted) stream.getAudioTracks().forEach((t) => (t.enabled = false));
        setVoiceChannel(id);
        socketService.connectVoice();
        socketService.emitVoice('voice:join', { channelId: id });
      } catch (err) {
        console.error('[Voice] Failed to get media', err);
      }
    },
    [isMuted, setVoiceChannel],
  );

  const leaveVoice = useCallback(() => {
    socketService.emitVoice('voice:leave', { channelId });
    Object.values(peersRef.current).forEach((pc) => pc.close());
    peersRef.current = {};
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setParticipants([]);
    setVoiceChannel(null);
  }, [channelId, setVoiceChannel]);

  const toggleMute = useCallback(() => {
    const muted = !isMuted;
    localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !muted));
    socketService.emitVoice('voice:mute', { channelId, isMuted: muted });
    useUIStore.getState().setMuted(muted);
  }, [isMuted, channelId]);

  // Voice socket events
  useVoiceSocket<{ userId: string; username: string; avatarKey: string | null }>(
    'voice:user-joined',
    ({ userId, username, avatarKey }) => {
      setParticipants((prev) => {
        if (prev.find((p) => p.userId === userId)) return prev;
        return [...prev, { userId, username, avatarKey, isMuted: false, isDeafened: false }];
      });
      const pc = createPeer(userId, true);
      peersRef.current[userId] = pc;
    },
  );

  useVoiceSocket<{ userId: string }>('voice:user-left', ({ userId }) => {
    peersRef.current[userId]?.close();
    delete peersRef.current[userId];
    setParticipants((prev) => prev.filter((p) => p.userId !== userId));
  });

  useVoiceSocket<{ fromUserId: string; signal: RTCSessionDescriptionInit | { type: 'candidate'; candidate: RTCIceCandidateInit } }>(
    'voice:signal',
    async ({ fromUserId, signal }) => {
      let pc = peersRef.current[fromUserId];
      if (!pc) {
        pc = createPeer(fromUserId, false);
        peersRef.current[fromUserId] = pc;
      }

      if (signal.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal as RTCSessionDescriptionInit));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketService.emitVoice('voice:signal', {
          targetUserId: fromUserId,
          signal: { type: 'answer', sdp: pc.localDescription },
        });
      } else if (signal.type === 'answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal as RTCSessionDescriptionInit));
      } else if (signal.type === 'candidate') {
        const s = signal as { type: 'candidate'; candidate: RTCIceCandidateInit };
        await pc.addIceCandidate(new RTCIceCandidate(s.candidate));
      }
    },
  );

  useVoiceSocket<{ userId: string; isMuted: boolean }>('voice:mute-state', ({ userId, isMuted: muted }) => {
    setParticipants((prev) =>
      prev.map((p) => (p.userId === userId ? { ...p, isMuted: muted } : p)),
    );
  });

  useVoiceSocket<VoiceParticipant[]>('voice:room-state', (roomParticipants) => {
    setParticipants(roomParticipants);
    roomParticipants.forEach(({ userId }) => {
      if (!peersRef.current[userId]) {
        peersRef.current[userId] = createPeer(userId, false);
      }
    });
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (channelId) leaveVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    participants,
    localStream: localStreamRef.current,
    joinVoice,
    leaveVoice,
    toggleMute,
    isMuted,
    isDeafened,
  };
}
