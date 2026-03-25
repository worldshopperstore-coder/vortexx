'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Shield, ShieldCheck, ShieldOff, Copy, CheckCheck } from 'lucide-react';
import Image from 'next/image';
import { authService } from '@/services/auth.service';

type Step = 'idle' | 'setup' | 'confirm' | 'backup' | 'disable';

interface SetupData {
  secret: string;
  qrDataUrl: string;
}

export function TwoFactorSection() {
  const [step, setStep] = useState<Step>('idle');
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const setupMutation = useMutation({
    mutationFn: () => authService.setup2FA(),
    onSuccess: (data) => {
      setSetupData(data);
      setStep('setup');
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(msg ?? 'Kurulum başlatılamadı.');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: () => authService.confirm2FA(code),
    onSuccess: (data) => {
      setBackupCodes(data.backupCodes);
      setStep('backup');
      setCode('');
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(msg ?? 'Kod doğrulanamadı.');
    },
  });

  const disableMutation = useMutation({
    mutationFn: () => authService.disable2FA(code),
    onSuccess: () => {
      setStep('idle');
      setCode('');
      setErrMsg('');
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(msg ?? 'Devre dışı bırakılamadı.');
    },
  });

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-white">İki Faktörlü Kimlik Doğrulama</h2>

      {errMsg && (
        <p className="mb-4 rounded-lg bg-red-500/15 px-4 py-3 text-sm text-red-400">{errMsg}</p>
      )}

      {/* Idle — not set up yet */}
      {step === 'idle' && (
        <div className="flex flex-col gap-4 max-w-md">
          <div className="flex items-start gap-3 rounded-xl bg-surface-800 p-4">
            <Shield className="mt-0.5 shrink-0 text-zinc-400" size={20} />
            <p className="text-sm text-zinc-300">
              2FA hesabınıza ek bir güvenlik katmanı ekler. Giriş yaparken kimlik
              doğrulama uygulamanızdan (Google Authenticator, Authy vb.) bir kod
              girmeniz gerekir.
            </p>
          </div>
          <button
            onClick={() => { setErrMsg(''); setupMutation.mutate(); }}
            disabled={setupMutation.isPending}
            className="btn btn-primary self-start"
          >
            2FA&apos;yı Etkinleştir
          </button>
          <button
            onClick={() => { setErrMsg(''); setCode(''); setStep('disable'); }}
            className="btn self-start text-red-400 hover:bg-red-500/15"
          >
            <ShieldOff size={16} className="mr-1.5 inline" />
            2FA&apos;yı Devre Dışı Bırak
          </button>
        </div>
      )}

      {/* Step: show QR */}
      {step === 'setup' && setupData && (
        <div className="flex flex-col gap-5 max-w-md">
          <p className="text-sm text-zinc-300">
            Kimlik doğrulama uygulamanızla aşağıdaki QR kodu tarayın.
          </p>
          <div className="flex justify-center rounded-xl bg-white p-4 w-44 h-44 self-start">
            <Image
              src={setupData.qrDataUrl}
              alt="2FA QR Kodu"
              width={160}
              height={160}
              unoptimized
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Manuel giriş anahtarı
            </p>
            <code className="block rounded bg-surface-700 px-3 py-2 text-xs font-mono text-zinc-200 break-all">
              {setupData.secret}
            </code>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Doğrulama Kodu
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="vortex-input w-36 text-center text-lg tracking-widest"
              maxLength={6}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => confirmMutation.mutate()}
              disabled={code.length < 6 || confirmMutation.isPending}
              className="btn btn-primary"
            >
              <ShieldCheck size={16} className="mr-1.5 inline" />
              {confirmMutation.isPending ? 'Doğrulanıyor…' : 'Doğrula & Etkinleştir'}
            </button>
            <button onClick={() => setStep('idle')} className="btn">
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Step: backup codes */}
      {step === 'backup' && (
        <div className="flex flex-col gap-4 max-w-md">
          <div className="flex items-start gap-3 rounded-xl bg-green-500/15 p-4">
            <ShieldCheck className="mt-0.5 shrink-0 text-green-400" size={20} />
            <p className="text-sm text-green-300">
              2FA başarıyla etkinleştirildi! Aşağıdaki yedek kodları güvenli bir
              yere kaydedin. Her kod yalnızca bir kez kullanılabilir.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-800 p-4">
            {backupCodes.map((c) => (
              <code key={c} className="font-mono text-sm text-zinc-200">
                {c}
              </code>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={copyBackupCodes} className="btn btn-primary">
              {copied ? <CheckCheck size={16} className="mr-1.5 inline" /> : <Copy size={16} className="mr-1.5 inline" />}
              {copied ? 'Kopyalandı!' : 'Kopyala'}
            </button>
            <button onClick={() => setStep('idle')} className="btn">
              Tamamla
            </button>
          </div>
        </div>
      )}

      {/* Disable flow */}
      {step === 'disable' && (
        <div className="flex flex-col gap-4 max-w-md">
          <p className="text-sm text-zinc-300">
            2FA&apos;yı devre dışı bırakmak için kimlik doğrulama uygulamanızdaki mevcut
            kodu girin.
          </p>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              TOTP Kodu
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="vortex-input w-36 text-center text-lg tracking-widest"
              maxLength={6}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => disableMutation.mutate()}
              disabled={code.length < 6 || disableMutation.isPending}
              className="btn bg-red-600 hover:bg-red-500 text-white"
            >
              {disableMutation.isPending ? 'Devre Dışı Bırakılıyor…' : 'Devre Dışı Bırak'}
            </button>
            <button onClick={() => setStep('idle')} className="btn">
              İptal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
