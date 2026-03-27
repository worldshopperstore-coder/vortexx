'use client';

import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Upload, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';
import { api } from '@/services/api';
import { SocialLinksSection } from './SocialLinksSection';
import { VerificationSection } from './VerificationSection';

export function ProfileSection() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [bio, setBio] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [saved, setSaved] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const bioMutation = useMutation({
    mutationFn: () => api.patch('/users/@me/profile', { bio, pronouns: pronouns || undefined, location: location || undefined, website: website || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const avatarMutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api.post('/users/@me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });

  const bannerMutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api.post('/users/@me/banner', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me'] });
      setBannerPreview(null);
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) avatarMutation.mutate(file);
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setBannerPreview(url);
    bannerMutation.mutate(file);
  };

  if (!user) return null;

  return (
    <div className="max-w-lg">
      <h2 className="mb-6 text-xl font-semibold text-white">Profil</h2>

      {/* Preview card */}
      <div className="mb-8 overflow-hidden rounded-2xl bg-surface-800 border border-surface-700/50">
        {/* Banner */}
        <div
          className="relative h-28 cursor-pointer group"
          style={{
            background: bannerPreview
              ? `url(${bannerPreview}) center/cover`
              : buildStorageUrl(user.bannerKey)
              ? `url(${buildStorageUrl(user.bannerKey)}) center/cover`
              : `linear-gradient(135deg, hsl(${(user.accentColor ?? 250)}, 60%, 40%), hsl(${((user.accentColor ?? 250) + 30) % 360}, 50%, 35%))`,
          }}
          onClick={() => bannerInputRef.current?.click()}
        >
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
            <Upload size={18} className="text-white" />
            <span className="ml-2 text-sm text-white/90 font-medium">Banner Değiştir</span>
          </div>
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBannerChange}
          />
        </div>

        {/* Avatar + name */}
        <div className="px-5 pb-5">
          <div className="relative -mt-10 mb-3 inline-block">
            <Avatar
              src={buildStorageUrl(user.avatarKey)}
              username={user.username}
              size={72}
              className="ring-4 ring-surface-800"
            />
            <button
              onClick={() => avatarInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 hover:opacity-100 transition-opacity"
              title="Avatar değiştir"
            >
              <Camera size={18} className="text-white" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <p className="text-lg font-semibold text-white">{user.displayName ?? user.username}</p>
          <p className="text-sm text-zinc-400">{user.username}#{user.tag}</p>
        </div>
      </div>

      {/* Upload status */}
      {(avatarMutation.isPending || bannerMutation.isPending) && (
        <p className="mb-3 text-xs text-brand-400 animate-pulse">Yükleniyor…</p>
      )}

      {/* Bio */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Hakkımda
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="vortex-input w-full resize-none"
          rows={4}
          maxLength={190}
          placeholder="Kendiniz hakkında bir şeyler yazın."
        />
        <div className="flex items-center justify-between">
          <div>
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-green-400">
                <CheckCircle2 size={14} />
                Profil güncellendi.
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500">{bio.length}/190</p>
        </div>
      </div>

      {/* Pronouns, Location, Website */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="space-y-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Zamirler
          </label>
          <input
            value={pronouns}
            onChange={(e) => setPronouns(e.target.value)}
            className="vortex-input w-full"
            maxLength={40}
            placeholder="he/him, she/her, they/them"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Konum
          </label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="vortex-input w-full"
            maxLength={100}
            placeholder="İstanbul, Türkiye"
          />
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Web Sitesi
        </label>
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="vortex-input w-full"
          placeholder="https://mysite.com"
        />
      </div>

      <button
        onClick={() => bioMutation.mutate()}
        disabled={bioMutation.isPending}
        className="btn btn-primary mt-5"
      >
        {bioMutation.isPending ? 'Kaydediliyor…' : 'Kaydet'}
      </button>

      {/* Social Links */}
      <SocialLinksSection />

      {/* Verification */}
      <VerificationSection />
    </div>
  );
}
