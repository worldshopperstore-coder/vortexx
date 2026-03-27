'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  text?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 16,
  md: 24,
  lg: 36,
};

export function LoadingState({ text, className, size = 'md' }: LoadingStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      <Loader2 size={sizes[size]} className="animate-spin text-brand-400" />
      {text && <p className="text-sm text-surface-300">{text}</p>}
    </div>
  );
}
