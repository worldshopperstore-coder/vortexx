'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Lock, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import { supabaseAuthService } from '@/services/supabase-auth.service';

const schema = z.object({
  email: z.string().email('Geçerli bir e-posta girin'),
  password: z.string().min(1, 'Şifre gerekli'),
  totpCode: z.string().length(6).optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const demoLogin = useAuthStore((s) => s.demoLogin);
  const [showPw, setShowPw] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleDemoLogin = () => {
    demoLogin();
    toast.success('Demo moduna hoş geldiniz!');
    router.push('/channels/me');
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      // Try Supabase auth first
      const sbResult = await supabaseAuthService.signIn(data.email, data.password);
      if (sbResult.session) {
        // Sync local user via backend
        const syncRes = await authService.supabaseSync(sbResult.session.access_token);
        setUser(syncRes.user);
        toast.success('Hoş geldiniz!');
        router.push('/channels/me');
        return;
      }

      // Fallback to legacy auth
      const res = await authService.login(data);
      if (res.requiresTwoFactor) {
        setRequires2FA(true);
        return;
      }
      setUser(res.user);
      toast.success('Hoş geldiniz!');
      router.push('/channels/me');
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? err.message ?? 'Giriş yapılamadı');
    }
  };

  return (
    <div className="bg-surface-700 rounded-2xl p-8 shadow-2xl border border-surface-400/30">
      {!mounted ? (
        <div className="flex items-center justify-center min-h-[360px]">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : (
      <>
      <h2 className="text-xl font-bold text-center mb-6 text-surface-50">
        {requires2FA ? 'İki Faktörlü Doğrulama' : 'Tekrar hoş geldiniz!'}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {!requires2FA ? (
          <>
            <div>
              <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">
                E-posta
              </label>
              <input {...register('email')} type="email" className="vortex-input" placeholder="ornek@vortex.app" autoComplete="email" />
              {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPw ? 'text' : 'password'}
                  className="vortex-input pr-10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-300 hover:text-surface-100"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
              <Link href="/forgot-password" className="text-xs text-brand-400 hover:underline mt-1 block">
                Şifreni mi unuttun?
              </Link>
            </div>
          </>
        ) : (
          <div>
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-brand-500/20 mx-auto mb-4">
              <Lock size={20} className="text-brand-400" />
            </div>
            <p className="text-surface-200 text-sm text-center mb-4">
              Doğrulayıcı uygulamanızdaki 6 haneli kodu girin.
            </p>
            <input
              {...register('totpCode')}
              type="text"
              maxLength={6}
              className="vortex-input text-center text-xl tracking-widest"
              placeholder="000000"
              autoFocus
            />
            {errors.totpCode && <p className="text-danger text-xs mt-1">{errors.totpCode.message}</p>}
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
          {requires2FA ? 'Doğrula' : 'Giriş Yap'}
        </button>
      </form>

      {!requires2FA && (
        <>
          <div className="relative my-4 flex items-center">
            <div className="flex-1 border-t border-surface-500" />
            <span className="mx-3 text-xs text-surface-300">veya</span>
            <div className="flex-1 border-t border-surface-500" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-brand-500/50 bg-brand-500/10 px-4 py-2.5 text-sm font-medium text-brand-300 hover:bg-brand-500/20 hover:text-brand-200 transition-colors"
          >
            <Zap size={15} />
            Demo ile Giriş Yap
          </button>

          <p className="text-center text-surface-200 text-sm mt-4">
            Hesabın yok mu?{' '}
            <Link href="/register" className="text-brand-400 hover:underline font-medium">
              Kayıt ol
            </Link>
          </p>
        </>
      )}
      </>
      )}
    </div>
  );
}
