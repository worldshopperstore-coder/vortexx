'use client';

import { cn } from '@/lib/utils';

interface SpeakingIndicatorProps {
  isSpeaking: boolean;
  size?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Wraps an avatar with an animated green glow ring when speaking.
 */
export function SpeakingIndicator({
  isSpeaking,
  size = 32,
  className,
  children,
}: SpeakingIndicatorProps) {
  return (
    <div className={cn('relative inline-flex', className)} style={{ width: size, height: size }}>
      {children}
      {isSpeaking && (
        <>
          <span
            className="absolute inset-[-3px] rounded-full border-2 border-green-400 animate-pulse"
            style={{ borderRadius: '50%' }}
          />
          <span
            className="absolute inset-[-3px] rounded-full bg-green-400/10 animate-ping"
            style={{ borderRadius: '50%', animationDuration: '1.5s' }}
          />
        </>
      )}
    </div>
  );
}

interface SoundWaveProps {
  active: boolean;
  className?: string;
  barCount?: number;
}

/**
 * Animated sound-wave bars shown next to speaking users.
 */
export function SoundWave({ active, className, barCount = 4 }: SoundWaveProps) {
  if (!active) return null;

  return (
    <div className={cn('flex items-end gap-[2px] h-3', className)}>
      {Array.from({ length: barCount }).map((_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-green-400"
          style={{
            animation: active ? `soundbar 0.6s ease-in-out ${i * 0.1}s infinite alternate` : 'none',
            height: '40%',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes soundbar {
          0% { height: 20%; }
          100% { height: 100%; }
        }
      `}</style>
    </div>
  );
}
