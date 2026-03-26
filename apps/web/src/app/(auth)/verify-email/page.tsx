'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { authService } from '@/services/auth.service';

type State = 'verifying' | 'success' | 'error';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [state, setState] = useState<State>('verifying');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setState('error');
      setErrorMsg('Doğrulama bağlantısı geçersiz.');
      return;
    }
    authService
      .verifyEmail(token)
      .then(() => setState('success'))
      .catch((err: unknown) => {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
        setErrorMsg(msg ?? 'Bağlantı geçersiz veya süresi dolmuş.');
        setState('error');
      });
  }, [token]);

  return (
    <div className="flex flex-col items-center text-center gap-6 max-w-sm">
      {state === 'verifying' && (
        <>
          <Loader2 className="animate-spin text-brand-400" size={48} />
          <h1 className="text-2xl font-bold text-white">E-posta Doğrulanıyor…</h1>
          <p className="text-zinc-400">Lütfen bekleyin.</p>
        </>
      )}

      {state === 'success' && (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
            <CheckCircle2 className="text-green-400" size={36} />
          </div>
          <h1 className="text-2xl font-bold text-white">E-posta Doğrulandı!</h1>
          <p className="text-zinc-400">
            Hesabınız başarıyla doğrulandı. Artık Vortex&apos;in tüm özelliklerini
            kullanabilirsiniz.
          </p>
          <Link href="/channels/me" className="btn btn-primary px-6 py-2.5">
            Uygulamaya Git
          </Link>
        </>
      )}

      {state === 'error' && (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20">
            <XCircle className="text-red-400" size={36} />
          </div>
          <h1 className="text-2xl font-bold text-white">Doğrulama Başarısız</h1>
          <p className="text-zinc-400">{errorMsg}</p>
          <Link href="/login" className="btn btn-primary px-6 py-2.5">
            Giriş Yap
          </Link>
        </>
      )}
    </div>
  );
}
