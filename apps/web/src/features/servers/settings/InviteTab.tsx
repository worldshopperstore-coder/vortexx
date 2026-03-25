'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Copy, CheckCheck, Link } from 'lucide-react';
import { api } from '@/services/api';

interface InviteTabProps {
  serverId: string;
  activeChannelId: string;
}

interface InviteResponse {
  code: string;
  url: string;
  expiresAt: string | null;
}

export function InviteTab({ serverId, activeChannelId }: InviteTabProps) {
  const [invite, setInvite] = useState<InviteResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [maxUses, setMaxUses] = useState(0);
  const [expiresIn, setExpiresIn] = useState(86400); // 24h

  const createMutation = useMutation({
    mutationFn: () =>
      api.post<{ data: InviteResponse }>(`/servers/${serverId}/channels/${activeChannelId}/invites`, {
        maxUses: maxUses || null,
        expiresIn: expiresIn || null,
      }).then(r => r.data.data),
    onSuccess: (data) => setInvite(data),
  });

  const copyInvite = () => {
    if (!invite) return;
    navigator.clipboard.writeText(`${window.location.origin}/invite/${invite.code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const EXPIRE_OPTIONS = [
    { label: '30 dakika', value: 1800 },
    { label: '1 saat', value: 3600 },
    { label: '6 saat', value: 21600 },
    { label: '12 saat', value: 43200 },
    { label: '1 gün', value: 86400 },
    { label: '7 gün', value: 604800 },
    { label: 'Asla', value: 0 },
  ];

  const USE_OPTIONS = [
    { label: 'Sınırsız', value: 0 },
    { label: '1 kullanım', value: 1 },
    { label: '5 kullanım', value: 5 },
    { label: '10 kullanım', value: 10 },
    { label: '25 kullanım', value: 25 },
    { label: '100 kullanım', value: 100 },
  ];

  return (
    <div className="max-w-md">
      <h2 className="mb-4 text-xl font-semibold text-white">Davet Linki Oluştur</h2>

      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Süre
          </label>
          <select
            value={expiresIn}
            onChange={(e) => setExpiresIn(Number(e.target.value))}
            className="vortex-input w-full"
          >
            {EXPIRE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Maks. Kullanım
          </label>
          <select
            value={maxUses}
            onChange={(e) => setMaxUses(Number(e.target.value))}
            className="vortex-input w-full"
          >
            {USE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={() => createMutation.mutate()}
        disabled={createMutation.isPending}
        className="btn btn-primary mb-6 flex items-center gap-1.5"
      >
        <Link size={15} />
        {createMutation.isPending ? 'Oluşturuluyor…' : 'Davet Oluştur'}
      </button>

      {invite && (
        <div className="rounded-xl bg-surface-800 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Davet Linki
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded bg-surface-700 px-3 py-2 text-sm text-zinc-200 font-mono break-all">
              {`${window.location.origin}/invite/${invite.code}`}
            </code>
            <button
              onClick={copyInvite}
              className="btn btn-primary shrink-0 flex items-center gap-1.5"
            >
              {copied ? <CheckCheck size={15} /> : <Copy size={15} />}
              {copied ? 'Kopyalandı!' : 'Kopyala'}
            </button>
          </div>
          {invite.expiresAt && (
            <p className="mt-2 text-xs text-zinc-500">
              Bitiş:{' '}
              {new Date(invite.expiresAt).toLocaleString('tr-TR')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
