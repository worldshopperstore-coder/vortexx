'use client';

import * as Popover from '@radix-ui/react-popover';
import { ReactNode } from 'react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';

interface ProfileUser {
  id: string;
  username: string;
  tag: string;
  displayName: string;
  avatarKey: string | null;
  bannerUrl: string | null;
  bio: string | null;
  status: 'ONLINE' | 'IDLE' | 'DND' | 'INVISIBLE' | 'OFFLINE';
  premiumTier: number;
  createdAt: string;
}

interface ProfileCardProps {
  user: ProfileUser;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

const statusLabel: Record<string, string> = {
  ONLINE: 'Online',
  IDLE: 'Idle',
  DND: 'Do Not Disturb',
  INVISIBLE: 'Invisible',
  OFFLINE: 'Offline',
};

export function ProfileCard({ user, children, side = 'right' }: ProfileCardProps) {
  const joinDate = new Date(user.createdAt).toLocaleDateString([], {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={side}
          sideOffset={8}
          className={cn(
            'z-50 w-72 overflow-hidden rounded-xl bg-surface-800 shadow-2xl',
            'animate-in fade-in-0 zoom-in-95',
          )}
        >
          {/* Banner */}
          <div
            className="h-16 w-full bg-gradient-to-br from-brand-600 to-purple-700"
            style={
              user.bannerUrl ? { backgroundImage: `url(${user.bannerUrl})`, backgroundSize: 'cover' } : undefined
            }
          />

          {/* Avatar */}
          <div className="-mt-8 px-4">
            <Avatar
              src={buildStorageUrl(user.avatarKey)}
              username={user.username}
              size={72}
              status={user.status}
              showStatus
              className="ring-4 ring-surface-800"
            />
          </div>

          <div className="p-4 pt-2">
            {/* Name + badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-white">{user.displayName ?? user.username}</p>
              {user.premiumTier > 0 && <Badge variant="premium" label="Plus" />}
            </div>
            <p className="text-sm text-zinc-400">
              {user.username}#{user.tag}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">{statusLabel[user.status] ?? 'Online'}</p>

            {user.bio && (
              <>
                <div className="my-3 h-px bg-surface-600" />
                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{user.bio}</p>
              </>
            )}

            <div className="my-3 h-px bg-surface-600" />
            <p className="text-xs text-zinc-500">
              <span className="font-semibold text-zinc-400">Member Since</span> {joinDate}
            </p>
          </div>

          <Popover.Arrow className="fill-surface-800" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
