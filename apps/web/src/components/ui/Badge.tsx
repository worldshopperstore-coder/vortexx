'use client';

import { cn } from '@/lib/utils';

type BadgeVariant = 'premium' | 'boost' | 'online' | 'idle' | 'dnd' | 'offline' | 'owner' | 'bot';

const variantStyles: Record<BadgeVariant, string> = {
  premium: 'bg-gradient-to-r from-brand-400 to-purple-500 text-white',
  boost: 'bg-pink-500 text-white',
  online: 'bg-green-500 text-white',
  idle: 'bg-yellow-400 text-black',
  dnd: 'bg-red-500 text-white',
  offline: 'bg-zinc-500 text-white',
  owner: 'bg-yellow-500 text-black',
  bot: 'bg-brand-500 text-white',
};

interface BadgeProps {
  variant: BadgeVariant;
  label?: string;
  className?: string;
}

export function Badge({ variant, label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        variantStyles[variant],
        className,
      )}
    >
      {label ?? variant}
    </span>
  );
}
