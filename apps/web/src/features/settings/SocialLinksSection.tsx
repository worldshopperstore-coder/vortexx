'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, X, Save, ExternalLink } from 'lucide-react';
import { api } from '@/services/api';

interface SocialLink {
  platform: string;
  url: string;
}

const PLATFORMS = [
  { key: 'twitter', label: 'Twitter / X', icon: '𝕏', placeholder: 'https://x.com/kullaniciadi' },
  { key: 'github', label: 'GitHub', icon: '⌨', placeholder: 'https://github.com/kullaniciadi' },
  { key: 'youtube', label: 'YouTube', icon: '▶', placeholder: 'https://youtube.com/@kanaliniz' },
  { key: 'twitch', label: 'Twitch', icon: '📺', placeholder: 'https://twitch.tv/kullaniciadi' },
  { key: 'steam', label: 'Steam', icon: '🎮', placeholder: 'https://steamcommunity.com/id/...' },
  { key: 'spotify', label: 'Spotify', icon: '🎵', placeholder: 'https://open.spotify.com/user/...' },
  { key: 'instagram', label: 'Instagram', icon: '📷', placeholder: 'https://instagram.com/kullaniciadi' },
  { key: 'discord', label: 'Discord', icon: '💬', placeholder: 'discord.gg/sunucu' },
  { key: 'website', label: 'Web Sitesi', icon: '🌐', placeholder: 'https://sitenizigiriniz.com' },
] as const;

const MAX_LINKS = 5;

export function SocialLinksSection() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/users/@me/showcase')
      .then(({ data }) => setLinks(data.links ?? []))
      .finally(() => setLoading(false));
  }, []);

  const addLink = () => {
    if (links.length >= MAX_LINKS) return;
    setLinks([...links, { platform: 'website', url: '' }]);
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, field: keyof SocialLink, value: string) => {
    const updated = [...links];
    updated[index] = { ...updated[index], [field]: value };
    setLinks(updated);
  };

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaved(false);
    try {
      await api.patch('/users/@me/showcase', { showcaseLinks: links.filter(l => l.url.trim()) });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }, [links]);

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-4 w-40 rounded bg-surface-700" />
        <div className="h-10 w-full rounded bg-surface-700" />
        <div className="h-10 w-full rounded bg-surface-700" />
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Sosyal Bağlantılar
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Profilinizde gösterilecek sosyal medya bağlantılarınız
          </p>
        </div>
        {links.length < MAX_LINKS && (
          <button
            onClick={addLink}
            className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors"
          >
            <Plus size={14} />
            Ekle
          </button>
        )}
      </div>

      {links.length === 0 ? (
        <div className="rounded-xl border border-dashed border-surface-600 bg-surface-800/50 p-6 text-center">
          <p className="text-sm text-zinc-500">Henüz sosyal bağlantı eklenmemiş.</p>
          <button
            onClick={addLink}
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-brand-400 hover:text-brand-300 transition-colors"
          >
            <Plus size={14} />
            İlk bağlantınızı ekleyin
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link, index) => {
            const platformCfg = PLATFORMS.find(p => p.key === link.platform);
            return (
              <div key={index} className="flex items-center gap-2 rounded-lg bg-surface-800 border border-surface-700/50 p-2.5">
                <select
                  value={link.platform}
                  onChange={(e) => updateLink(index, 'platform', e.target.value)}
                  className="vortex-input w-36 text-sm"
                >
                  {PLATFORMS.map(p => (
                    <option key={p.key} value={p.key}>
                      {p.icon} {p.label}
                    </option>
                  ))}
                </select>
                <input
                  value={link.url}
                  onChange={(e) => updateLink(index, 'url', e.target.value)}
                  className="vortex-input flex-1 text-sm"
                  placeholder={platformCfg?.placeholder ?? 'URL girin'}
                />
                {link.url && (
                  <a
                    href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-zinc-500 hover:text-brand-400 transition-colors"
                    title="Bağlantıyı aç"
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
                <button
                  onClick={() => removeLink(index)}
                  className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
                  title="Kaldır"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary flex items-center gap-1.5"
          >
            <Save size={14} />
            {saving ? 'Kaydediliyor…' : 'Bağlantıları Kaydet'}
          </button>
          {saved && (
            <span className="text-sm text-green-400">Kaydedildi!</span>
          )}
          <span className="text-xs text-zinc-500 ml-auto">{links.length}/{MAX_LINKS}</span>
        </div>
      )}
    </div>
  );
}
