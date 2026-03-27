'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Monitor, MonitorOff } from 'lucide-react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { useVoice } from '@/hooks/use-voice';
import { useUIStore } from '@/stores/ui.store';
import { SpeakingIndicator, SoundWave } from './SpeakingIndicator';

interface VoiceRoomProps {
  channelId: string;
  channelName: string;
}

function ParticipantTile({
  participant,
}: {
  participant: ReturnType<typeof useVoice>['participants'][0];
}) {
  const hasVideo = participant.stream && participant.stream.getVideoTracks().length > 0;

  return (
    <div
      className={cn(
        'relative flex flex-col items-center gap-2 rounded-xl bg-surface-800 p-4',
        'border border-surface-700 transition-all duration-200',
        participant.isSpeaking && 'ring-2 ring-green-500 border-green-500/30',
      )}
    >
      {hasVideo ? (
        <video
          autoPlay
          playsInline
          ref={(el) => {
            if (el && participant.stream) el.srcObject = participant.stream;
          }}
          className="h-40 w-full rounded-lg object-cover bg-black"
        />
      ) : (
        <SpeakingIndicator isSpeaking={participant.isSpeaking} size={80}>
          <Avatar
            src={buildStorageUrl(participant.avatarUrl)}
            username={participant.username}
            size={80}
          />
        </SpeakingIndicator>
      )}

      <div className="flex items-center gap-1.5">
        <span className={cn(
          'text-sm font-medium',
          participant.isSpeaking ? 'text-green-400' : 'text-white',
        )}>
          {participant.displayName ?? participant.username}
        </span>
        {participant.isSpeaking && <SoundWave active barCount={3} />}
      </div>

      {/* Status icons */}
      <div className="absolute bottom-12 right-3 flex gap-1">
        {participant.isMuted && (
          <span className="rounded-full bg-red-500/90 p-1">
            <MicOff size={10} className="text-white" />
          </span>
        )}
        {participant.isDeafened && (
          <span className="rounded-full bg-red-500/90 p-1">
            <HeadphoneOff size={10} className="text-white" />
          </span>
        )}
        {participant.isStreaming && (
          <span className="rounded-full bg-brand-500/90 p-1">
            <Monitor size={10} className="text-white" />
          </span>
        )}
      </div>
    </div>
  );
}

export function VoiceRoom({ channelId, channelName }: VoiceRoomProps) {
  const voiceChannelId = useUIStore((s) => s.voiceChannelId);
  const {
    participants,
    isMuted,
    isDeafened,
    isScreenSharing,
    joinVoice,
    leaveVoice,
    toggleMute,
    toggleDeafen,
    toggleScreenShare,
  } = useVoice(channelId);

  // Auto-join when navigating to a voice channel
  useEffect(() => {
    if (channelId && voiceChannelId === channelId) {
      joinVoice(channelId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId]);

  return (
    <div className="flex flex-1 flex-col bg-surface-700">
      {/* Header */}
      <div className="flex h-12 items-center border-b border-surface-600 px-4 gap-2">
        <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
        </svg>
        <span className="font-semibold text-white">{channelName}</span>
        <span className="ml-2 text-sm text-zinc-400">
          {participants.length} bagli
        </span>
      </div>

      {/* Participant grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {participants.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-zinc-500">
            <Headphones size={48} className="opacity-30" />
            <p className="text-sm">Henuz kimse burada degil</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {participants.map((p) => (
              <ParticipantTile key={p.userId} participant={p} />
            ))}
          </div>
        )}
      </div>

      {/* Voice controls bar */}
      <div className="flex items-center justify-center gap-3 border-t border-surface-600 py-3 bg-surface-800/50">
        <Tooltip content={isMuted ? 'Sesi Ac' : 'Sessize Al'} side="top">
          <button
            onClick={toggleMute}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full transition-colors',
              isMuted ? 'bg-red-500 text-white' : 'bg-surface-600 text-white hover:bg-surface-500',
            )}
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
        </Tooltip>

        <Tooltip content={isDeafened ? 'Sagir Modu Kapat' : 'Sagir Modu Ac'} side="top">
          <button
            onClick={toggleDeafen}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full transition-colors',
              isDeafened ? 'bg-red-500 text-white' : 'bg-surface-600 text-white hover:bg-surface-500',
            )}
          >
            {isDeafened ? <HeadphoneOff size={20} /> : <Headphones size={20} />}
          </button>
        </Tooltip>

        <Tooltip content={isScreenSharing ? 'Paylasimi Durdur' : 'Ekran Paylas'} side="top">
          <button
            onClick={toggleScreenShare}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full transition-colors',
              isScreenSharing ? 'bg-brand-500 text-white' : 'bg-surface-600 text-white hover:bg-surface-500',
            )}
          >
            {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
          </button>
        </Tooltip>

        <Tooltip content="Baglantiyi Kes" side="top">
          <button
            onClick={leaveVoice}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
          >
            <PhoneOff size={20} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
