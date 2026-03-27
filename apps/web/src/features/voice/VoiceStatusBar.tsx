'use client';

import { Mic, MicOff, Headphones, HeadphoneOff, PhoneOff, Signal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useVoice } from '@/hooks/use-voice';
import { Tooltip } from '@/components/ui/Tooltip';
import { SoundWave } from './SpeakingIndicator';

interface VoiceStatusBarProps {
  channelName?: string;
}

export function VoiceStatusBar({ channelName }: VoiceStatusBarProps) {
  const voiceChannelId = useUIStore((s) => s.voiceChannelId);
  const { isMuted, isDeafened, toggleMute, toggleDeafen, leaveVoice } =
    useVoice(voiceChannelId);

  if (!voiceChannelId) return null;

  return (
    <div className="border-t border-surface-700 bg-surface-800 px-3 py-2">
      {/* Connection info */}
      <div className="flex items-center gap-2 mb-1.5">
        <Signal size={14} className="text-green-400" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-green-400">Ses Baglantisi</p>
          {channelName && (
            <p className="text-[11px] text-zinc-400 truncate">{channelName}</p>
          )}
        </div>
        <SoundWave active={!isMuted} barCount={3} />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5">
        <Tooltip content={isMuted ? 'Sesi Ac' : 'Sessize Al'} side="top">
          <button
            onClick={toggleMute}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
              isMuted
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                : 'bg-surface-700 text-zinc-300 hover:bg-surface-600 hover:text-white',
            )}
          >
            {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        </Tooltip>

        <Tooltip content={isDeafened ? 'Sagir Modu Kapat' : 'Sagir Modu'} side="top">
          <button
            onClick={toggleDeafen}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
              isDeafened
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                : 'bg-surface-700 text-zinc-300 hover:bg-surface-600 hover:text-white',
            )}
          >
            {isDeafened ? <HeadphoneOff size={16} /> : <Headphones size={16} />}
          </button>
        </Tooltip>

        <div className="flex-1" />

        <Tooltip content="Baglantiyi Kes" side="top">
          <button
            onClick={leaveVoice}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
          >
            <PhoneOff size={16} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
