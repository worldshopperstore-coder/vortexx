'use client';

interface LevelBadgeProps {
  level: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-5 h-5 text-[10px]',
  md: 'w-7 h-7 text-xs',
  lg: 'w-9 h-9 text-sm',
};

const colorByLevel = (level: number) => {
  if (level >= 80) return 'from-yellow-400 to-amber-500'; // legendary
  if (level >= 60) return 'from-purple-400 to-pink-500';  // epic
  if (level >= 40) return 'from-blue-400 to-cyan-500';    // rare
  if (level >= 20) return 'from-green-400 to-emerald-500'; // uncommon
  return 'from-zinc-400 to-zinc-500'; // common
};

export function LevelBadge({ level, size = 'md', className = '' }: LevelBadgeProps) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-gradient-to-br ${colorByLevel(level)} font-bold text-white ${sizeMap[size]} ${className}`}
      title={`Seviye ${level}`}
    >
      {level}
    </div>
  );
}
