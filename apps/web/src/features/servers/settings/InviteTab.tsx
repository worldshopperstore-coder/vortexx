'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy, CheckCheck, Link, Trash2, Users } from 'lucide-react';
import { api } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';

interface InviteTabProps {
  serverId: string;
  activeChannelId: string;
}

interface InviteResponse {
  code: string;
  url: string;
  expiresAt: string | null;
}

interface Invite {
  id: string;
  code: string;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  isTemporary: boolean;
  createdAt: string;
  creator: { id: string; username: string; displayName: string; avatarKey: string | null } | null;
}

export function InviteTab({ serverId, activeChannelId }: InviteTabProps) {
  const qc = useQueryClient();
  const [invite, setInvite] = useState<InviteResponse | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [maxUses, setMaxUses] = useState(0);
  const [expiresIn, setExpiresIn] = useState(86400);

  const { data: invites = [] } = useQuery<Invite[]>({
    queryKey: ['invites', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/invites`);
      return data as Invite[];
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post<InviteResponse>(`/servers/${serverId}/channels/${activeChannelId}/invites`, {
        maxUses: maxUses || null,
        expiresIn: expiresIn || null,
      }).then(r => r.data),
    onSuccess: (data) => {
      setInvite(data);
      qc.invalidateQueries({ queryKey: ['invites', serverId] });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (inviteId: string) => api.delete(`/servers/${serverId}/invites/${inviteId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invites', serverId] }),
  });

  const copyLink = (code: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${code}`);
    setCopied(code);
    setTimeout(() => setCopied(null), 2500);
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}dk önce`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}sa önce`;
    const days = Math.floor(hours / 24);
    return `${days}g önce`;
  };

  const timeUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - Date.now();
    if (diff <= 0) return 'Süresi dolmuş';
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}dk kaldı`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}sa kaldı`;
    const days = Math.floor(hours / 24);
    return `${days}g kaldı`;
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

  const activeInvites = invites.filter((inv) => !inv.expiresAt || new Date(inv.expiresAt).getTime() > Date.now());

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">Davet Linki Oluştur</h2>

      <div className="mb-4 grid grid-cols-2 gap-4 max-w-md">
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
        <div className="rounded-xl bg-surface-800 p-4 mb-6 max-w-md">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Yeni Davet Linki
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded bg-surface-700 px-3 py-2 text-sm text-zinc-200 font-mono break-all">
              {`${typeof window !== 'undefined' ? window.location.origin : ''}/invite/${invite.code}`}
            </code>
            <button
              onClick={() => copyLink(invite.code)}
              className="btn btn-primary shrink-0 flex items-center gap-1.5"
            >
              {copied === invite.code ? <CheckCheck size={15} /> : <Copy size={15} />}
              {copied === invite.code ? 'Kopyalandı!' : 'Kopyala'}
            </button>
          </div>
        </div>
      )}

      {/* Active invites list */}
      {activeInvites.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-zinc-400 uppercase tracking-wider">
            Aktif Davetler — {activeInvites.length}
          </h3>
          <div className="space-y-2">
            {activeInvites.map((inv) => (
              <div key={inv.id} className="flex items-center gap-3 rounded-xl bg-surface-800 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <code className="text-sm font-mono text-brand-400">{inv.code}</code>
                    <button
                      onClick={() => copyLink(inv.code)}
                      className="text-zinc-500 hover:text-zinc-300 transition-colors"
                      title="Kopyala"
                    >
                      {copied === inv.code ? <CheckCheck size={13} /> : <Copy size={13} />}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    {inv.creator && (
                      <span>{inv.creator.displayName ?? inv.creator.username}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users size={11} />
                      {inv.usedCount}{inv.maxUses > 0 ? `/${inv.maxUses}` : ''} kullanım
                    </span>
                    {inv.expiresAt && (
                      <span>{timeUntil(inv.expiresAt)}</span>
                    )}
                    {!inv.expiresAt && <span>Süresiz</span>}
                    <span>{timeAgo(inv.createdAt)}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Bu daveti iptal etmek istiyor musunuz?')) {
                      revokeMutation.mutate(inv.id);
                    }
                  }}
                  disabled={revokeMutation.isPending}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                  title="İptal Et"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
