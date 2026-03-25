'use client';

import { Trophy, Gamepad2, Link2, Sparkles, ExternalLink } from 'lucide-react';

interface ShowcaseData {
  badges: string[];
  games: string[];
  links: { platform: string; url: string }[];
  cosmetics: string[];
}

const PLATFORM_ICONS: Record<string, string> = {
  twitter: '𝕏', github: '⌨', youtube: '▶', twitch: '🎮',
  steam: '🎯', spotify: '🎵', website: '🌐',
};

export function ProfileShowcaseDisplay({ showcase }: { showcase: ShowcaseData }) {
  const hasContent = showcase.badges.length > 0 || showcase.games.length > 0
    || showcase.links.length > 0 || showcase.cosmetics.length > 0;

  if (!hasContent) return null;

  return (
    <div className="space-y-3">
      {/* Badges */}
      {showcase.badges.length > 0 && (
        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Trophy size={12} /> Badges
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {showcase.badges.map((badge) => (
              <span key={badge} className="rounded-md bg-surface-700 px-2 py-0.5 text-xs text-zinc-300">
                {badge}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Games */}
      {showcase.games.length > 0 && (
        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Gamepad2 size={12} /> Featured Games
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {showcase.games.map((game) => (
              <span key={game} className="rounded-md bg-surface-700 px-2 py-0.5 text-xs text-zinc-300">
                {game}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Links */}
      {showcase.links.length > 0 && (
        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Link2 size={12} /> Links
          </h4>
          <div className="flex flex-wrap gap-2">
            {showcase.links.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-surface-700 px-2.5 py-1 text-xs text-brand-400 hover:text-brand-300 transition-colors"
              >
                <span>{PLATFORM_ICONS[link.platform] ?? '🔗'}</span>
                {link.platform}
                <ExternalLink size={10} />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Cosmetics */}
      {showcase.cosmetics.length > 0 && (
        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Sparkles size={12} /> Featured Cosmetics
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {showcase.cosmetics.map((cosmetic) => (
              <span key={cosmetic} className="rounded-md bg-surface-700 px-2 py-0.5 text-xs text-purple-300">
                {cosmetic}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
