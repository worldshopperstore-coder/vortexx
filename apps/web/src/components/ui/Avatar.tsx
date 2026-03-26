'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

type Status = 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE';

const statusColors: Record<Status, string> = {
  ONLINE: 'bg-green-500',
  IDLE: 'bg-yellow-400',
  DND: 'bg-red-500',
  INVISIBLE: 'bg-zinc-500',
  OFFLINE: 'bg-zinc-500',
};

interface AvatarProps {
  src?: string | null;
  username: string;
  size?: number;
  status?: Status;
  className?: string;
  showStatus?: boolean;
  onClick?: () => void;
}

function getInitial(username?: string) {
  return (username ?? '?').slice(0, 2).toUpperCase();
}

export function Avatar({
  src,
  username,
  size = 40,
  status,
  className,
  showStatus = false,
  onClick,
}: AvatarProps) {
  return (
    <div
      className={cn('relative flex-shrink-0', className)}
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      {src ? (
        <Image
          src={src}
          alt={username}
          width={size}
          height={size}
          className="rounded-full object-cover"
        />
      ) : (
        <div
          className="flex items-center justify-center rounded-full bg-brand-500 font-semibold text-white select-none"
          style={{ width: size, height: size, fontSize: size * 0.35 }}
        >
          {getInitial(username)}
        </div>
      )}
      {showStatus && status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-2 border-surface-800',
            statusColors[status] ?? statusColors.OFFLINE,
          )}
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
}
