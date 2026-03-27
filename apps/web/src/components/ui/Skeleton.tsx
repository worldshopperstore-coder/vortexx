'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'shimmer' | 'circle' | 'text';
  count?: number;
}

export function Skeleton({ className, variant = 'default', count = 1 }: SkeletonProps) {
  const base =
    variant === 'shimmer' ? 'shimmer' :
    variant === 'circle'  ? 'skeleton rounded-full' :
    variant === 'text'    ? 'skeleton h-3 rounded' :
    'skeleton';

  if (count > 1) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={cn(base, className)} />
        ))}
      </div>
    );
  }

  return <div className={cn(base, className)} />;
}

/* ─── Message skeleton preset ─────────────────────── */
export function MessageSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-4 p-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-start gap-3 animate-pulse">
          <div className="skeleton w-10 h-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-1.5 flex-1 pt-1">
            <div className="skeleton h-3 w-28 rounded" />
            <div className="skeleton h-3 w-full max-w-md rounded" />
            {i % 2 === 0 && <div className="skeleton h-3 w-3/4 max-w-sm rounded" />}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Channel list skeleton preset ────────────────── */
export function ChannelListSkeleton() {
  return (
    <div className="flex flex-col gap-1 p-2">
      <div className="skeleton h-3 w-20 rounded mb-2 ml-2" />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="skeleton h-8 rounded-md" />
      ))}
      <div className="skeleton h-3 w-16 rounded mb-2 ml-2 mt-4" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="skeleton h-8 rounded-md" />
      ))}
    </div>
  );
}

/* ─── Server sidebar skeleton ─────────────────────── */
export function ServerListSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 py-3">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="skeleton w-12 h-12 rounded-[24px]" />
      ))}
    </div>
  );
}
