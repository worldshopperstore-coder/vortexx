'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Lock, Eye, Palette, Mic, Star, Crown, LogOut, X } from 'lucide-react';
import { cn, buildStorageUrl } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { useAuthStore } from '@/stores/auth.store';
import { Avatar } from '@/components/ui/Avatar';
import { api } from '@/services/api';
import { authService } from '@/services/auth.service';
import { AccountPasswordSection } from './AccountPasswordSection';
import { AccountIdentitySection } from './AccountIdentitySection';
import { TwoFactorSection } from './TwoFactorSection';
import { SessionsSection } from './SessionsSection';
import { ProfileSection } from './ProfileSection';
import { AppearanceSection } from './AppearanceSection';
import { SubscriptionPanel } from '@/features/premium/SubscriptionPanel';
import { ProfileCustomizationPanel } from '@/features/premium/ProfileCustomizationPanel';
import { ProfileShowcaseEditor } from '@/features/premium/ProfileShowcaseEditor';

type Tab = 'account' | 'profile' | 'premium' | 'security' | 'sessions' | 'appearance' | 'voice';

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'account', label: 'Hesabım', icon: User },
  { id: 'profile', label: 'Profil', icon: Star },
  { id: 'premium', label: 'Premium', icon: Crown },
  { id: 'security', label: 'Güvenlik', icon: Lock },
  { id: 'sessions', label: 'Oturumlar', icon: Eye },
  { id: 'appearance', label: 'Görünüm', icon: Palette },
  { id: 'voice', label: 'Ses & Görüntü', icon: Mic },
];

export function SettingsDrawer() {
  const { showSettingsDrawer, toggleSettingsDrawer } = useUIStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const queryClient = useQueryClient();

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: () => api.patch('/users/@me/profile', { displayName }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  });

  const { mutate: uploadAvatar } = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api.post('/users/@me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  });

  if (!showSettingsDrawer) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => toggleSettingsDrawer()}
      />

      {/* Drawer — fixed size, never shrinks/grows */}
      <div
        className="relative flex bg-surface-900 shadow-2xl overflow-hidden border border-surface-700/50 rounded-2xl"
        style={{ width: '900px', height: 'calc(100vh - 80px)' }}
      >
        {/* Close button */}
        <button
          onClick={() => toggleSettingsDrawer()}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-surface-600 bg-surface-800/80 text-zinc-400 hover:bg-surface-700 hover:text-white transition-colors"
          title="Kapat"
        >
          <X size={18} />
        </button>

        {/* Sidebar — fixed width */}
        <nav className="flex w-52 shrink-0 flex-col bg-surface-800 py-5 px-3 border-r border-surface-700/50 overflow-y-auto">
          <p className="px-2.5 mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Kullanıcı Ayarları
          </p>
          <div className="space-y-0.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150',
                  activeTab === id
                    ? 'bg-brand-500/15 text-brand-400'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-surface-700/60',
                )}
              >
                <Icon size={16} className="shrink-0" />
                {label}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-3">
            <div className="h-px bg-surface-700 mb-2" />
            <button
              onClick={() => { logout(); toggleSettingsDrawer(); }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-colors duration-150"
            >
              <LogOut size={16} className="shrink-0" />
              Çıkış Yap
            </button>
          </div>
        </nav>

        {/* Main content — fills remaining space, scrolls independently */}
        <main className="flex-1 min-h-0 overflow-y-auto p-8 pr-14">
          {activeTab === 'account' && user && (
            <div className="max-w-lg">
              <h2 className="mb-6 text-xl font-semibold text-white">Hesabım</h2>
              <div className="mb-8 flex items-center gap-4 rounded-xl bg-surface-800 p-4">
                <div className="relative shrink-0">
                  <Avatar src={buildStorageUrl(user.avatarKey)} username={user.username} size={80} />
                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                    <span className="text-xs font-medium text-white">Değiştir</span>
                    <input
                      type="file"
                      accept="image/*,image/gif"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])}
                    />
                  </label>
                </div>
                <div className="min-w-0">
                  <p className="text-xl font-semibold text-white truncate">{user.displayName ?? user.username}</p>
                  <p className="text-sm text-zinc-400">
                    {user.username}#{user.tag}
                  </p>
                  {Number(user.premiumTier) > 0 && (
                    <span className="mt-1 inline-block rounded bg-brand-500 px-2 py-0.5 text-xs font-semibold text-white">
                      Vortex Plus
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Görünen Ad
                  </label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="vortex-input w-full"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    E-posta
                  </label>
                  <input
                    value={user.email ?? ''}
                    disabled
                    className="vortex-input w-full opacity-60"
                  />
                  {!user.emailVerified && (
                    <p className="mt-1 text-xs text-amber-400">
                      E-postanız henüz doğrulanmadı.
                    </p>
                  )}
                </div>
                <button
                  onClick={() => updateProfile()}
                  disabled={isPending}
                  className="btn btn-primary"
                >
                  {isPending ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                </button>
              </div>

              <AccountIdentitySection />
              <AccountPasswordSection />
            </div>
          )}

          {activeTab === 'profile' && <ProfileSection />}

          {activeTab === 'premium' && (
            <div className="max-w-lg space-y-8">
              <div>
                <h2 className="mb-6 text-xl font-semibold text-white">Premium Üyelik</h2>
                <SubscriptionPanel />
              </div>
              <div>
                <h2 className="mb-4 text-lg font-semibold text-white">Kozmetik Özelleştirme</h2>
                <ProfileCustomizationPanel />
              </div>
              <div>
                <h2 className="mb-4 text-lg font-semibold text-white">Profil Vitrin</h2>
                <ProfileShowcaseEditor />
              </div>
            </div>
          )}

          {activeTab === 'appearance' && <AppearanceSection />}

          {activeTab === 'voice' && (
            <div className="max-w-lg">
              <h2 className="mb-6 text-xl font-semibold text-white">Ses & Görüntü</h2>
              <p className="text-sm text-zinc-400">Ses cihazı ayarları yakında eklenecek.</p>
            </div>
          )}

          {activeTab === 'security' && <TwoFactorSection />}

          {activeTab === 'sessions' && <SessionsSection />}
        </main>
      </div>
    </div>
  );
}
