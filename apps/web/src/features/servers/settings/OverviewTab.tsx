'use client';

import { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Save, Trash2, AlertTriangle } from 'lucide-react';
import { api } from '@/services/api';
import { buildStorageUrl } from '@/lib/utils';

interface ServerOverview {
  id: string;
  name: string;
  description: string | null;
  iconKey: string | null;
}

interface OverviewTabProps {
  serverId: string;
}

export function OverviewTab({ serverId }: OverviewTabProps) {
  const qc = useQueryClient();
  const iconInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saved, setSaved] = useState(false);

  const { data: server } = useQuery<ServerOverview>({
    queryKey: ['server', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}`);
      return data.data as ServerOverview;
    },
    enabled: !!serverId,
  });

  useEffect(() => {
    if (server) {
      setName(server.name);
      setDescription(server.description ?? '');
    }
  }, [server]);

  const saveMutation = useMutation({
    mutationFn: () => api.patch(`/servers/${serverId}`, { name, description }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['server', serverId] });
      qc.invalidateQueries({ queryKey: ['my-servers'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const iconMutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api.post(`/servers/${serverId}/icon`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['server', serverId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/servers/${serverId}`),
    onSuccess: () => {
      window.location.href = '/channels/me';
    },
  });

  const confirmDelete = () => {
    if (window.confirm(`"${server?.name}" sunucusunu kalıcı olarak silmek istediğinizden emin misiniz?`)) {
      deleteMutation.mutate();
    }
  };

  return (
    <div className="max-w-md space-y-6">
      <h2 className="text-xl font-semibold text-white">Sunucu Genel Bakış</h2>

      {/* Icon */}
      <div className="flex items-center gap-4">
        <div
          className="group relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-surface-700 overflow-hidden"
          onClick={() => iconInputRef.current?.click()}
        >
          {server?.iconKey ? (
            <img
              src={buildStorageUrl(server.iconKey) ?? ''}
              alt={server.name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-white">{server?.name?.[0]?.toUpperCase()}</span>
          )}
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera size={20} className="text-white" />
          </div>
          <input
            ref={iconInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) iconMutation.mutate(f); }}
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{server?.name}</p>
          <p className="text-xs text-zinc-400">İkon için tıklayın (SVG, PNG, JPG, GIF)</p>
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Sunucu Adı
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="vortex-input w-full"
          maxLength={100}
        />
      </div>

      {/* Description */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Açıklama
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="vortex-input w-full resize-none"
          rows={3}
          maxLength={500}
          placeholder="Sunucunuzu tanımlayın..."
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="btn btn-primary flex items-center gap-1.5"
        >
          <Save size={15} />
          {saveMutation.isPending ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        {saved && <span className="text-sm text-green-400">Kaydedildi ✓</span>}
      </div>

      {/* Danger zone */}
      <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" />
          <div className="flex-1">
            <p className="font-semibold text-red-400">Tehlike Bölgesi</p>
            <p className="mt-1 text-sm text-red-300/70">
              Sunucuyu silmek geri alınamaz. Tüm kanallar ve mesajlar kalıcı olarak silinir.
            </p>
          </div>
        </div>
        <button
          onClick={confirmDelete}
          disabled={deleteMutation.isPending}
          className="mt-3 flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 size={14} />
          Sunucuyu Sil
        </button>
      </div>
    </div>
  );
}
