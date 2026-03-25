'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '@/services/auth.service';
import { supabaseAuthService } from '@/services/supabase-auth.service';

const schema = z
  .object({
    email: z.string().email('Geçerli bir e-posta girin'),
    username: z
      .string()
      .min(2, 'En az 2 karakter')
      .max(32, 'En fazla 32 karakter')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Sadece harf, rakam, nokta, - ve _ kullanın'),
    displayName: z.string().min(2, 'En az 2 karakter').max(32),
    password: z
      .string()
      .min(8, 'En az 8 karakter')
      .regex(/[A-Z]/, 'En az bir büyük harf')
      .regex(/[a-z]/, 'En az bir küçük harf')
      .regex(/[0-9]/, 'En az bir rakam'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Şifreler eşleşmiyor',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const pw = watch('password', '');
  const strength = [/[A-Z]/, /[a-z]/, /[0-9]/, /[!@#$%^&*]/, /.{12,}/].filter((r) => r.test(pw)).length;

  const onSubmit = async (data: FormData) => {
    try {
      // Try Supabase signup first
      const sbResult = await supabaseAuthService.signUp(data.email, data.password, data.username);
      if (sbResult.user) {
        // Also create local backend user via legacy endpoint
        await authService.register({ email: data.email, username: data.username, displayName: data.displayName, password: data.password });
        setDone(true);
        return;
      }

      // Fallback to legacy register only
      await authService.register({ email: data.email, username: data.username, displayName: data.displayName, password: data.password });
      setDone(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? err.message ?? 'Kayıt yapılamadı');
    }
  };

  if (done) {
    return (
      <div className="bg-surface-700 rounded-2xl p-8 text-center border border-surface-400/30">
        <CheckCircle2 size={48} className="text-success mx-auto mb-4" />
        <h2 className="text-xl font-bold text-surface-50 mb-2">Kayıt tamamlandı!</h2>
        <p className="text-surface-200 text-sm mb-6">
          E-posta adresinize doğrulama bağlantısı gönderildi. Hesabınızı etkinleştirmek için e-postanızı kontrol edin.
        </p>
        <Link href="/login" className="btn-primary inline-flex">Giriş Yap</Link>
      </div>
    );
  }

  return (
    <div className="bg-surface-700 rounded-2xl p-8 shadow-2xl border border-surface-400/30">
      <h2 className="text-xl font-bold text-center mb-6 text-surface-50">Bir hesap oluştur</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">Kullanıcı Adı</label>
            <input {...register('username')} className="vortex-input" placeholder="vortexuser" autoComplete="username" />
            {errors.username && <p className="text-danger text-xs mt-1">{errors.username.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">Görünen Ad</label>
            <input {...register('displayName')} className="vortex-input" placeholder="Vortex User" />
            {errors.displayName && <p className="text-danger text-xs mt-1">{errors.displayName.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">E-posta</label>
          <input {...register('email')} type="email" className="vortex-input" placeholder="ornek@vortex.app" autoComplete="email" />
          {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">Şifre</label>
          <div className="relative">
            <input {...register('password')} type={showPw ? 'text' : 'password'} className="vortex-input pr-10" placeholder="••••••••" autoComplete="new-password" />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-300 hover:text-surface-100">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {/* Strength bar */}
          {pw && (
            <div className="flex gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? ['bg-danger', 'bg-warning', 'bg-warning', 'bg-success', 'bg-success'][strength - 1] : 'bg-surface-400'}`} />
              ))}
            </div>
          )}
          {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">Şifre Tekrar</label>
          <input {...register('confirmPassword')} type="password" className="vortex-input" placeholder="••••••••" autoComplete="new-password" />
          {errors.confirmPassword && <p className="text-danger text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>

        <p className="text-xs text-surface-200">
          Kayıt olarak{' '}
          <Link href="/terms" className="text-brand-400 hover:underline">Kullanım Koşulları</Link>
          {' '}ve{' '}
          <Link href="/privacy" className="text-brand-400 hover:underline">Gizlilik Politikası</Link>
          'nı kabul etmiş olursunuz.
        </p>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
          Hesap Oluştur
        </button>
      </form>

      <p className="text-center text-surface-200 text-sm mt-6">
        Zaten hesabın var mı?{' '}
        <Link href="/login" className="text-brand-400 hover:underline font-medium">Giriş yap</Link>
      </p>
    </div>
  );
}
