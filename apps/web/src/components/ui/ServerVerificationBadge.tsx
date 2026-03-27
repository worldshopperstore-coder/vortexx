'use client';

import { BadgeCheck, Shield, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

type VerificationStatus = 'NONE' | 'VERIFIED' | 'OFFICIAL' | 'CREATOR';

interface ServerVerificationBadgeProps {
  status: VerificationStatus | string;
  size?: number;
  className?: string;
}

const CONFIG: Record<string, { icon: typeof BadgeCheck; color: string; label: string } | null> = {
  NONE: null,
  VERIFIED: { icon: BadgeCheck, color: 'text-blue-400', label: 'Doğrulanmış Sunucu' },
  OFFICIAL: { icon: Shield, color: 'text-green-400', label: 'Resmi Sunucu' },
  CREATOR: { icon: Crown, color: 'text-yellow-400', label: 'İçerik Üretici Sunucusu' },
};

export function ServerVerificationBadge({ status, size = 16, className }: ServerVerificationBadgeProps) {
  const config = CONFIG[status];
  if (!config) return null;

  const Icon = config.icon;

  return (
    <span title={config.label} className={cn(config.color, className)}>
      <Icon size={size} />
    </span>
  );
}
