'use client';

import { useEffect, useState, useCallback } from 'react';
import { Trophy, Gamepad2, Link2, Sparkles, Plus, X, Save, GripVertical } from 'lucide-react';
import { api } from '@/services/api';

interface ShowcaseData {
  badges: string[];
  games: string[];
  links: { platform: string; url: string }[];
  cosmetics: string[];
}

const PLATFORMS = [
  { key: 'twitter', label: 'Twitter / X', prefix: 'https://x.com/' },
  { key: 'github', label: 'GitHub', prefix: 'https://github.com/' },
  { key: 'youtube', label: 'YouTube', prefix: 'https://youtube.com/' },
  { key: 'twitch', label: 'Twitch', prefix: 'https://twitch.tv/' },
  { key: 'steam', label: 'Steam', prefix: 'https://steamcommunity.com/id/' },
  { key: 'spotify', label: 'Spotify', prefix: '' },
  { key: 'website', label: 'Website', prefix: '' },
];

export function ProfileShowcaseEditor() {
  const [showcase, setShowcase] = useState<ShowcaseData>({ badges: [], games: [], links: [], cosmetics: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'badges' | 'games' | 'links' | 'cosmetics'>('badges');

  useEffect(() => {
    api.get('/users/@me/showcase')
      .then(({ data }) => setShowcase(data.data ?? data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await api.patch('/users/@me/showcase', {
        showcaseBadges: showcase.badges,
        showcaseGames: showcase.games,
        showcaseLinks: showcase.links,
        showcaseCosmetics: showcase.cosmetics,
      });
    } finally {
      setSaving(false);
    }
  }, [showcase]);

  const addLink = () => {
    if (showcase.links.length >= 5) return;
    setShowcase((prev) => ({ ...prev, links: [...prev.links, { platform: 'website', url: '' }] }));
  };

  const removeLink = (idx: number) => {
    setShowcase((prev) => ({ ...prev, links: prev.links.filter((_, i) => i !== idx) }));
  };

  const updateLink = (idx: number, field: 'platform' | 'url', val: string) => {
    setShowcase((prev) => ({
      ...prev,
      links: prev.links.map((l, i) => (i === idx ? { ...l, [field]: val } : l)),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const TABS = [
    { key: 'badges' as const, label: 'Badges', icon: Trophy, count: showcase.badges.length, max: 6 },
    { key: 'games' as const, label: 'Games', icon: Gamepad2, count: showcase.games.length, max: 4 },
    { key: 'links' as const, label: 'Links', icon: Link2, count: showcase.links.length, max: 5 },
    { key: 'cosmetics' as const, label: 'Cosmetics', icon: Sparkles, count: showcase.cosmetics.length, max: 6 },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <GripVertical size={20} className="text-brand-400" />
            Profile Showcase
          </h3>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary text-xs flex items-center gap-1.5"
          >
            <Save size={14} />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-1 rounded-lg bg-surface-700 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.key ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon size={12} />
                {tab.label}
                <span className="text-[10px] opacity-60">({tab.count}/{tab.max})</span>
              </button>
            );
          })}
        </div>

        {/* Links editor */}
        {activeTab === 'links' && (
          <div className="space-y-3">
            {showcase.links.map((link, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={link.platform}
                  onChange={(e) => updateLink(idx, 'platform', e.target.value)}
                  className="rounded-lg bg-surface-700 px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p.key} value={p.key}>{p.label}</option>
                  ))}
                </select>
                <input
                  type="url"
                  placeholder="URL"
                  value={link.url}
                  onChange={(e) => updateLink(idx, 'url', e.target.value)}
                  className="flex-1 rounded-lg bg-surface-700 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <button
                  onClick={() => removeLink(idx)}
                  className="text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {showcase.links.length < 5 && (
              <button
                onClick={addLink}
                className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300"
              >
                <Plus size={14} /> Add link
              </button>
            )}
          </div>
        )}

        {/* Badges / Games / Cosmetics — placeholder grid */}
        {activeTab !== 'links' && (
          <div className="py-6 text-center">
            <p className="text-sm text-zinc-400">
              Select up to {TABS.find((t) => t.key === activeTab)?.max} {activeTab} to feature on your profile.
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              This section will populate with your earned {activeTab}.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
