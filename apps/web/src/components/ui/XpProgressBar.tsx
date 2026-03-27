'use client';

interface XpProgressBarProps {
  currentXp: number;
  nextLevelXp: number;
  level: number;
  showText?: boolean;
  className?: string;
}

export function XpProgressBar({
  currentXp,
  nextLevelXp,
  level,
  showText = true,
  className = '',
}: XpProgressBarProps) {
  const progress = nextLevelXp > 0 ? Math.min((currentXp / nextLevelXp) * 100, 100) : 100;
  const isMaxLevel = level >= 100;

  return (
    <div className={`w-full ${className}`}>
      {showText && (
        <div className="flex items-center justify-between mb-1 text-xs text-zinc-400">
          <span>Seviye {level}</span>
          <span>
            {isMaxLevel ? 'MAX' : `${currentXp.toLocaleString()} / ${nextLevelXp.toLocaleString()} XP`}
          </span>
        </div>
      )}
      <div className="w-full h-2 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
