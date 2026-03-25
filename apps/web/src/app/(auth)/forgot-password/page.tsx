'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '@/services/auth.service';

const schema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      await authService.forgotPassword(data.email);
      setSentEmail(data.email);
      setSent(true);
    } catch {
      // Güvenlik için hata mesajı gösterme (e-posta enumeration)
      setSentEmail(data.email);
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center text-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <CheckCircle2 className="text-green-400" size={32} />
        </div>
        <h1 className="text-2xl font-bold text-white">E-posta Gönderildi</h1>
        <p className="text-zinc-400 max-w-sm">
          <span className="text-white font-medium">{sentEmail}</span> adresine şifre sıfırlama
          bağlantısı gönderdik. Gelen kutunuzu ve spam klasörünüzü kontrol edin.
        </p>
        <Link
          href="/login"
          className="mt-2 flex items-center gap-2 text-brand-400 hover:text-brand-300 transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Giriş sayfasına dön
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white">Şifreni Sıfırla</h1>
        <p className="mt-1 text-sm text-zinc-400">
          E-posta adresini gir, sana sıfırlama bağlantısı gönderelim.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            E-posta
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
            />
            <input
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder="ornek@email.com"
              className="vortex-input w-full pl-9"
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary flex items-center justify-center gap-2 py-2.5"
        >
          {isSubmitting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            'Sıfırlama Bağlantısı Gönder'
          )}
        </button>
      </form>

      <Link
        href="/login"
        className="flex items-center justify-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} />
        Giriş sayfasına dön
      </Link>
    </div>
  );
}
