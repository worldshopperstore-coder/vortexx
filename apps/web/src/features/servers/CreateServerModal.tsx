'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { serverService } from '@/services/server.service';
import { useUIStore } from '@/stores/ui.store';
import { useServerStore } from '@/stores/server.store';

type Step = 'choose' | 'create' | 'join';

export function CreateServerModal() {
  const { createServerModal, setCreateServerModal } = useUIStore();
  const [step, setStep] = useState<Step>('choose');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: () =>
      serverService.createServer({ name: name.trim(), description: description.trim() || undefined }, iconFile ?? undefined),
    onSuccess: (server) => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      if (server?.id) {
        useServerStore.getState().addServer(server);
      }
      handleClose();
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message ?? 'Sunucu oluşturulamadı');
    },
  });

  const { mutate: join, isPending: isJoining } = useMutation({
    mutationFn: () => {
      const code = inviteCode.trim().split('/').pop() ?? '';
      return serverService.joinByInvite(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      handleClose();
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message ?? 'Sunucuya katılınamadı');
    },
  });

  const handleClose = () => {
    setCreateServerModal(false);
    setStep('choose');
    setName('');
    setDescription('');
    setInviteCode('');
    setIconFile(null);
    setIconPreview(null);
    setError(null);
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('İkon dosyası en fazla 4MB olabilir');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Sadece resim dosyaları kabul edilir');
      return;
    }
    setError(null);
    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
  };

  return (
    <Modal open={createServerModal} onClose={handleClose} title="Sunucu Oluştur">
      {step === 'choose' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-zinc-400">
            Sunucu, senin ve arkadaşlarının takıldığı yerdir. Hemen bir tane oluştur ve sohbete başla.
          </p>
          <button
            onClick={() => { setStep('create'); setError(null); }}
            className="btn btn-primary w-full"
          >
            Kendi Sunucumu Oluştur
          </button>
          <div className="relative flex items-center gap-2">
            <div className="flex-1 h-px bg-surface-600" />
            <span className="text-xs text-zinc-500">VEYA</span>
            <div className="flex-1 h-px bg-surface-600" />
          </div>
          <button
            onClick={() => { setStep('join'); setError(null); }}
            className="btn btn-ghost w-full border border-surface-500"
          >
            Bir Sunucuya Katıl
          </button>
        </div>
      )}

      {step === 'create' && (
        <div className="flex flex-col gap-4">
          <button onClick={() => { setStep('choose'); setError(null); }} className="self-start text-xs text-zinc-400 hover:text-white">
            ← Geri
          </button>

          {/* Icon upload */}
          <div className="flex justify-center">
            <label className="cursor-pointer group">
              <div className={cn(
                'flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-surface-500 transition-colors group-hover:border-brand-400',
                iconPreview ? 'border-transparent' : '',
              )}>
                {iconPreview ? (
                  <img src={iconPreview} alt="icon" className="h-full w-full rounded-full object-cover" />
                ) : (
                  <span className="text-center text-xs text-zinc-400 group-hover:text-brand-400">
                    İkon Yükle
                  </span>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleIconChange} />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Sunucu Adı
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Harika Sunucum"
              className="vortex-input w-full"
              maxLength={100}
            />
            <p className="mt-1 text-[11px] text-zinc-600">{name.length}/100</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Açıklama <span className="text-zinc-600 normal-case">(isteğe bağlı)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bu sunucu ne hakkında?"
              className="vortex-input w-full resize-none"
              rows={2}
              maxLength={1024}
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            onClick={() => create()}
            disabled={!name.trim() || name.trim().length < 2 || isCreating}
            className="btn btn-primary w-full"
          >
            {isCreating ? 'Oluşturuluyor...' : 'Sunucu Oluştur'}
          </button>
        </div>
      )}

      {step === 'join' && (
        <div className="flex flex-col gap-4">
          <button onClick={() => { setStep('choose'); setError(null); }} className="self-start text-xs text-zinc-400 hover:text-white">
            ← Geri
          </button>
          <p className="text-sm text-zinc-400">
            Bir davet linki veya kodu girerek mevcut bir sunucuya katıl.
          </p>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Davet Linki veya Kodu
            </label>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="https://vortex.gg/invite/hTKzmak"
              className="vortex-input w-full"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            onClick={() => join()}
            disabled={!inviteCode.trim() || isJoining}
            className="btn btn-primary w-full"
          >
            {isJoining ? 'Katılınıyor...' : 'Sunucuya Katıl'}
          </button>
        </div>
      )}
    </Modal>
  );
}
