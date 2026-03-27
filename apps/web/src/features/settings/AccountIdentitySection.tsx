'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertTriangle, Mail, AtSign } from 'lucide-react';
import { api } from '@/services/api';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

// ── Username Change ──────────────────────────────────────
const usernameSchema = z.object({
  username: z
    .string()
    .min(2, 'En az 2 karakter')
    .max(32, 'En fazla 32 karakter')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Sadece harf, rakam, nokta, - ve _'),
  password: z.string().min(1, 'Şifre gerekli'),
});

type UsernameData = z.infer<typeof usernameSchema>;

// ── Email Change ─────────────────────────────────────────
const emailSchema = z.object({
  newEmail: z.string().email('Geçerli bir e-posta girin'),
  password: z.string().min(1, 'Şifre gerekli'),
});

type EmailData = z.infer<typeof emailSchema>;

export function AccountIdentitySection() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [usernameSuccess, setUsernameSuccess] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  // ── Username Form ───────────────────────────────────────
  const {
    register: regUsername,
    handleSubmit: submitUsername,
    reset: resetUsername,
    setError: setUsernameError,
    formState: { errors: usernameErrors, isSubmitting: usernameSubmitting },
  } = useForm<UsernameData>({ resolver: zodResolver(usernameSchema) });

  const onUsernameSubmit = async (data: UsernameData) => {
    try {
      const res = await api.patch('/users/@me/username', data);
      const result = res.data;
      resetUsername();
      setUsernameSuccess(`Kullanıcı adı değiştirildi: ${result.username}#${result.tag}`);
      if (user) setUser({ ...user, username: result.username, tag: result.tag });
      setTimeout(() => setUsernameSuccess(''), 5000);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setUsernameError('username', { message: msg ?? 'Kullanıcı adı değiştirilemedi' });
    }
  };

  // ── Email Form ──────────────────────────────────────────
  const {
    register: regEmail,
    handleSubmit: submitEmail,
    reset: resetEmail,
    setError: setEmailError,
    formState: { errors: emailErrors, isSubmitting: emailSubmitting },
  } = useForm<EmailData>({ resolver: zodResolver(emailSchema) });

  const onEmailSubmit = async (data: EmailData) => {
    try {
      await api.patch('/users/@me/email', data);
      resetEmail();
      setEmailSuccess('E-posta güncellendi. Yeni adresinize doğrulama bağlantısı gönderildi.');
      if (user) setUser({ ...user, email: data.newEmail, emailVerified: false });
      setTimeout(() => setEmailSuccess(''), 5000);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setEmailError('newEmail', { message: msg ?? 'E-posta değiştirilemedi' });
    }
  };

  // ── Resend verification ─────────────────────────────────
  const handleResend = async () => {
    setResending(true);
    setResendMsg('');
    try {
      await authService.resendVerification();
      setResendMsg('Doğrulama e-postası gönderildi');
    } catch (err: any) {
      setResendMsg(err?.response?.data?.message ?? 'Gönderilemedi');
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      {/* Email verification banner */}
      {user && !user.emailVerified && (
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-amber-500/10 border border-amber-500/30 px-4 py-3">
          <AlertTriangle size={18} className="text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-amber-300 font-medium">E-posta doğrulanmadı</p>
            <p className="text-xs text-amber-400/80 mt-0.5">
              Hesabınızın güvenliği için e-postanızı doğrulayın.
            </p>
            <button
              onClick={handleResend}
              disabled={resending}
              className="mt-2 text-xs font-medium text-amber-300 hover:text-amber-200 underline transition-colors disabled:opacity-50"
            >
              {resending ? 'Gönderiliyor...' : 'Doğrulama e-postasını tekrar gönder'}
            </button>
            {resendMsg && <p className="text-xs text-amber-400 mt-1">{resendMsg}</p>}
          </div>
        </div>
      )}

      {/* Username change */}
      <div className="mt-8 border-t border-surface-700 pt-6">
        <h3 className="mb-4 text-base font-semibold text-white flex items-center gap-2">
          <AtSign size={16} className="text-zinc-400" />
          Kullanıcı Adı Değiştir
        </h3>

        {usernameSuccess && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-500/15 px-4 py-3 text-sm text-green-400">
            <CheckCircle2 size={16} />
            {usernameSuccess}
          </div>
        )}

        <form onSubmit={submitUsername(onUsernameSubmit)} className="grid gap-3 max-w-md">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Yeni Kullanıcı Adı
            </label>
            <input
              {...regUsername('username')}
              className="vortex-input w-full"
              placeholder={user?.username ?? 'yenikullaniciadi'}
            />
            {usernameErrors.username && (
              <p className="mt-1 text-xs text-red-400">{usernameErrors.username.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Şifre (onay)
            </label>
            <input
              {...regUsername('password')}
              type="password"
              className="vortex-input w-full"
              autoComplete="current-password"
            />
            {usernameErrors.password && (
              <p className="mt-1 text-xs text-red-400">{usernameErrors.password.message}</p>
            )}
          </div>
          <button type="submit" disabled={usernameSubmitting} className="btn btn-primary w-fit">
            {usernameSubmitting ? 'Değiştiriliyor...' : 'Kullanıcı Adını Değiştir'}
          </button>
        </form>
      </div>

      {/* Email change */}
      <div className="mt-8 border-t border-surface-700 pt-6">
        <h3 className="mb-4 text-base font-semibold text-white flex items-center gap-2">
          <Mail size={16} className="text-zinc-400" />
          E-posta Değiştir
        </h3>

        {emailSuccess && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-500/15 px-4 py-3 text-sm text-green-400">
            <CheckCircle2 size={16} />
            {emailSuccess}
          </div>
        )}

        <form onSubmit={submitEmail(onEmailSubmit)} className="grid gap-3 max-w-md">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Yeni E-posta
            </label>
            <input
              {...regEmail('newEmail')}
              type="email"
              className="vortex-input w-full"
              placeholder="yeni@vortex.app"
            />
            {emailErrors.newEmail && (
              <p className="mt-1 text-xs text-red-400">{emailErrors.newEmail.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Şifre (onay)
            </label>
            <input
              {...regEmail('password')}
              type="password"
              className="vortex-input w-full"
              autoComplete="current-password"
            />
            {emailErrors.password && (
              <p className="mt-1 text-xs text-red-400">{emailErrors.password.message}</p>
            )}
          </div>
          <button type="submit" disabled={emailSubmitting} className="btn btn-primary w-fit">
            {emailSubmitting ? 'Değiştiriliyor...' : 'E-postayı Değiştir'}
          </button>
        </form>
      </div>
    </>
  );
}
