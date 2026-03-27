'use client';

import { useEffect, useState } from 'react';
import { X, Hash, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';
import { serverService } from '@/services/server.service';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const CHANNEL_TYPES = [
  { value: 'TEXT', label: 'Metin Kanalı', icon: Hash, desc: 'Mesaj gönderin, resim paylaşın, sohbet edin' },
  { value: 'VOICE', label: 'Ses Kanalı', icon: Volume2, desc: 'Sesli sohbet edin, ekran paylaşın' },
] as const;

export function CreateChannelModal() {
  const { createChannelModal, closeCreateChannelModal } = useUIStore();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [type, setType] = useState<string>('TEXT');
  const [loading, setLoading] = useState(false);

  if (!createChannelModal) return null;

  const { serverId, categoryId, initialType } = createChannelModal;

  useEffect(() => {
    setType(initialType ?? 'TEXT');
  }, [initialType, createChannelModal]);

  const handleCreate = async () => {
    const trimmed = name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u00C0-\u024F\u0400-\u04FF\u4e00-\u9fff-]/g, '');
    if (!trimmed) {
      toast.error('Kanal ismi gerekli');
      return;
    }

    setLoading(true);
    try {
      await serverService.createChannel(serverId, {
        name: trimmed,
        type,
        categoryId: categoryId ?? undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['server', serverId] });
      toast.success('Kanal oluşturuldu!');
      handleClose();
    } catch (err: any) {
      toast.error(err?.message ?? 'Kanal oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setType('TEXT');
    closeCreateChannelModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 animate-in fade-in duration-150">
      <div className="absolute inset-0" onClick={handleClose} />
      <div className="relative bg-surface-700 rounded-xl w-full max-w-md shadow-2xl border border-surface-500/30 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-surface-600">
          <h2 className="text-lg font-semibold text-white">Kanal Oluştur</h2>
          <button onClick={handleClose} className="text-zinc-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Channel Type */}
          <div>
            <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-2">
              Kanal Türü
            </label>
            <div className="space-y-2">
              {CHANNEL_TYPES.map((ct) => (
                <button
                  key={ct.value}
                  onClick={() => setType(ct.value)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg border transition-all',
                    type === ct.value
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-surface-500 bg-surface-600/50 hover:bg-surface-600',
                  )}
                >
                  <ct.icon size={20} className={type === ct.value ? 'text-brand-400' : 'text-zinc-400'} />
                  <div className="text-left">
                    <p className={cn('text-sm font-medium', type === ct.value ? 'text-white' : 'text-surface-100')}>
                      {ct.label}
                    </p>
                    <p className="text-xs text-zinc-400">{ct.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Channel Name */}
          <div>
            <label className="block text-xs font-semibold text-surface-200 uppercase tracking-wide mb-1.5">
              Kanal İsmi
            </label>
            <div className="flex items-center bg-surface-900 rounded-lg border border-surface-500 focus-within:border-brand-500 transition-colors">
              <span className="pl-3 text-zinc-400">
                {type === 'VOICE' ? <Volume2 size={16} /> : <Hash size={16} />}
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="yeni-kanal"
                maxLength={100}
                autoFocus
                className="flex-1 bg-transparent px-2 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500"
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleCreate()}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-4 border-t border-surface-600">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-surface-200 hover:text-white transition-colors"
          >
            İptal
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !name.trim()}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-lg transition-all',
              loading || !name.trim()
                ? 'bg-brand-600/50 text-white/50 cursor-not-allowed'
                : 'bg-brand-600 text-white hover:bg-brand-500',
            )}
          >
            {loading ? 'Oluşturuluyor...' : 'Kanal Oluştur'}
          </button>
        </div>
      </div>
    </div>
  );
}
