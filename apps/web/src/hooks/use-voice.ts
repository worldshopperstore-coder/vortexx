'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { socketService } from '@/services/socket.service';
import { useUIStore } from '@/stores/ui.store';
import { useVoiceSocket } from './use-socket';

interface VoiceParticipant {
  userId: string;
  username: string;
  displayName?: string;
  avatarUrl: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  isStreaming: boolean;
  stream?: MediaStream;
  screenStream?: MediaStream;
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

const SPEAKING_THRESHOLD = 15; // dB threshold
const SPEAKING_CHECK_INTERVAL = 100; // ms

export function useVoice(channelId: string | null) {
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const speakingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { isMuted, isDeafened, setVoiceChannel, setMuted, setDeafened } = useUIStore();

  // ── Speaking Detection ──────────────────────────────────
  const startSpeakingDetection = useCallback((stream: MediaStream) => {
    try {
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.4;
      source.connect(analyser);

      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let wasSpeaking = false;

      speakingIntervalRef.current = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length;
        const speaking = avg > SPEAKING_THRESHOLD;

        if (speaking !== wasSpeaking) {
          wasSpeaking = speaking;
          socketService.emitVoice('voice:speaking', { speaking });
        }
      }, SPEAKING_CHECK_INTERVAL);
    } catch {
      // AudioContext not supported
    }
  }, []);

  const stopSpeakingDetection = useCallback(() => {
    if (speakingIntervalRef.current) {
      clearInterval(speakingIntervalRef.current);
      speakingIntervalRef.current = null;
    }
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    analyserRef.current = null;
  }, []);

  // ── Peer Connection ─────────────────────────────────────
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
          prev.map((p) =>
            p.userId === targetUserId ? { ...p, stream: remoteStream } : p,
          ),
        );
      };

      // Add local audio tracks
      localStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      // Add screen share tracks if active
      screenStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, screenStreamRef.current!);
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

  // ── Join / Leave ────────────────────────────────────────
  const joinVoice = useCallback(
    async (id: string) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        localStreamRef.current = stream;
        if (isMuted) stream.getAudioTracks().forEach((t) => (t.enabled = false));
        setVoiceChannel(id);
        socketService.connectVoice();
        socketService.emitVoice('voice:join', { channelId: id });
        startSpeakingDetection(stream);
      } catch (err) {
        console.error('[Voice] Mikrofon erisilemiyor', err);
      }
    },
    [isMuted, setVoiceChannel, startSpeakingDetection],
  );

  const leaveVoice = useCallback(() => {
    socketService.emitVoice('voice:leave', { channelId });
    Object.values(peersRef.current).forEach((pc) => pc.close());
    peersRef.current = {};
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    setIsScreenSharing(false);
    setParticipants([]);
    setVoiceChannel(null);
    stopSpeakingDetection();
  }, [channelId, setVoiceChannel, stopSpeakingDetection]);

  // ── Mute / Deafen ──────────────────────────────────────
  const toggleMute = useCallback(() => {
    const muted = !isMuted;
    localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !muted));
    socketService.emitVoice('voice:mute', { muted, deafened: isDeafened });
    setMuted(muted);
  }, [isMuted, isDeafened, setMuted]);

  const toggleDeafen = useCallback(() => {
    const deafened = !isDeafened;
    // Deafen also mutes
    if (deafened && !isMuted) {
      localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = false));
      setMuted(true);
    }
    // Un-deafen restores mute to previous state
    if (!deafened && isMuted) {
      localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = true));
      setMuted(false);
    }

    // Mute/unmute remote audio based on deafen
    participants.forEach((p) => {
      if (p.stream) {
        p.stream.getAudioTracks().forEach((t) => (t.enabled = !deafened));
      }
    });

    socketService.emitVoice('voice:mute', {
      muted: deafened ? true : false,
      deafened,
    });
    setDeafened(deafened);
  }, [isDeafened, isMuted, participants, setMuted, setDeafened]);

  // ── Screen Share ────────────────────────────────────────
  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      // Stop screen share
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      setIsScreenSharing(false);
      socketService.emitVoice('voice:screen-share', { streaming: false });

      // Renegotiate peers to remove screen track
      Object.entries(peersRef.current).forEach(([userId, pc]) => {
        pc.getSenders().forEach((sender) => {
          if (sender.track?.kind === 'video') {
            pc.removeTrack(sender);
          }
        });
      });
    } else {
      try {
        const screen = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        screenStreamRef.current = screen;
        setIsScreenSharing(true);
        socketService.emitVoice('voice:screen-share', { streaming: true });

        // Add screen track to all peers
        const videoTrack = screen.getVideoTracks()[0];
        Object.entries(peersRef.current).forEach(([, pc]) => {
          pc.addTrack(videoTrack, screen);
        });

        // Handle user stopping share via browser UI
        videoTrack.onended = () => {
          screenStreamRef.current = null;
          setIsScreenSharing(false);
          socketService.emitVoice('voice:screen-share', { streaming: false });
        };
      } catch {
        // User cancelled screen share dialog
      }
    }
  }, [isScreenSharing]);

  // ── Socket Event Listeners ──────────────────────────────
  useVoiceSocket<{ userId: string; username?: string; avatarUrl?: string | null }>(
    'voice:user-joined',
    ({ userId, username, avatarUrl }) => {
      setParticipants((prev) => {
        if (prev.find((p) => p.userId === userId)) return prev;
        return [
          ...prev,
          {
            userId,
            username: username ?? userId,
            avatarUrl: avatarUrl ?? null,
            isMuted: false,
            isDeafened: false,
            isSpeaking: false,
            isStreaming: false,
          },
        ];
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

  useVoiceSocket<{
    fromUserId: string;
    signal: RTCSessionDescriptionInit | { type: 'candidate'; candidate: RTCIceCandidateInit };
  }>('voice:signal', async ({ fromUserId, signal }) => {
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
  });

  // Fixed: listen for voice:state-changed (matches backend emission)
  useVoiceSocket<{ userId: string; isMuted?: boolean; isDeafened?: boolean; isStreaming?: boolean }>(
    'voice:state-changed',
    ({ userId, isMuted: muted, isDeafened: deafened, isStreaming: streaming }) => {
      setParticipants((prev) =>
        prev.map((p) => {
          if (p.userId !== userId) return p;
          return {
            ...p,
            ...(muted !== undefined && { isMuted: muted }),
            ...(deafened !== undefined && { isDeafened: deafened }),
            ...(streaming !== undefined && { isStreaming: streaming }),
          };
        }),
      );
    },
  );

  useVoiceSocket<{ userId: string; speaking: boolean }>(
    'voice:speaking',
    ({ userId, speaking }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.userId === userId ? { ...p, isSpeaking: speaking } : p)),
      );
    },
  );

  // Room state on join — full participant list from backend
  useVoiceSocket<Array<{
    userId: string;
    isMuted: boolean;
    isDeafened: boolean;
    isStreaming: boolean;
    user: { username: string; displayName: string | null; avatarUrl: string | null };
  }>>(
    'voice:room-state',
    (roomParticipants) => {
      const mapped: VoiceParticipant[] = roomParticipants.map((p) => ({
        userId: p.userId,
        username: p.user.username,
        displayName: p.user.displayName ?? undefined,
        avatarUrl: p.user.avatarUrl,
        isMuted: p.isMuted,
        isDeafened: p.isDeafened,
        isSpeaking: false,
        isStreaming: p.isStreaming,
      }));
      setParticipants(mapped);
      mapped.forEach(({ userId }) => {
        if (!peersRef.current[userId]) {
          peersRef.current[userId] = createPeer(userId, false);
        }
      });
    },
  );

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
    toggleDeafen,
    toggleScreenShare,
    isScreenSharing,
    isMuted,
    isDeafened,
  };
}
