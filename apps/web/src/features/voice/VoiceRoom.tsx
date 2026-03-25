'use client';

import { Mic, MicOff, Headphones, PhoneOff, Monitor } from 'lucide-react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { useVoice } from '@/hooks/use-voice';
import { useUIStore } from '@/stores/ui.store';

interface VoiceRoomProps {
  channelId: string;
  channelName: string;
}

function ParticipantTile({
  participant,
}: {
  participant: ReturnType<typeof useVoice>['participants'][0];
}) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center gap-2 rounded-xl bg-surface-800 p-4',
        'border border-surface-700',
        !participant.isMuted && 'ring-2 ring-green-500',
      )}
    >
      {participant.stream ? (
        <video
          autoPlay
          muted={participant.stream === undefined}
          ref={(el) => {
            if (el && participant.stream) el.srcObject = participant.stream;
          }}
          className="h-40 w-full rounded-lg object-cover bg-black"
        />
      ) : (
        <Avatar
          src={buildStorageUrl(participant.avatarKey)}
          username={participant.username}
          size={80}
        />
      )}
      <span className="text-sm font-medium text-white">{participant.username}</span>
      {participant.isMuted && (
        <span className="absolute bottom-10 right-3 rounded-full bg-red-500 p-0.5">
          <MicOff size={10} className="text-white" />
        </span>
      )}
    </div>
  );
}

export function VoiceRoom({ channelId, channelName }: VoiceRoomProps) {
  const { participants, isMuted, isDeafened, leaveVoice, toggleMute } = useVoice(channelId);
  const { setDeafened } = useUIStore();

  return (
    <div className="flex flex-1 flex-col bg-surface-700">
      {/* Header */}
      <div className="flex h-12 items-center border-b border-surface-600 px-4 gap-2">
        <span className="font-semibold text-white">🔊 {channelName}</span>
        <span className="ml-2 text-sm text-zinc-400">{participants.length} connected</span>
      </div>

      {/* Participant grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {participants.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-zinc-500">
            <Headphones size={48} className="opacity-30" />
            <p className="text-sm">No one else is here yet.</p>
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
      <div className="flex items-center justify-center gap-3 border-t border-surface-600 py-3">
        <Tooltip content={isMuted ? 'Unmute' : 'Mute'} side="top">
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

        <Tooltip content={isDeafened ? 'Undeafen' : 'Deafen'} side="top">
          <button
            onClick={() => setDeafened(!isDeafened)}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full transition-colors',
              isDeafened ? 'bg-red-500 text-white' : 'bg-surface-600 text-white hover:bg-surface-500',
            )}
          >
            <Headphones size={20} />
          </button>
        </Tooltip>

        <Tooltip content="Screen Share" side="top">
          <button className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-600 text-white hover:bg-surface-500 transition-colors">
            <Monitor size={20} />
          </button>
        </Tooltip>

        <Tooltip content="Disconnect" side="top">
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
