'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Monitor, Smartphone, Globe, Trash2, Loader2 } from 'lucide-react';
import { authService } from '@/services/auth.service';

interface Session {
  id: string;
  deviceInfo: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

function deviceIcon(userAgent: string) {
  const ua = userAgent?.toLowerCase() ?? '';
  if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
    return <Smartphone size={18} className="text-zinc-400" />;
  }
  if (ua.includes('curl') || ua.includes('postman')) {
    return <Globe size={18} className="text-zinc-400" />;
  }
  return <Monitor size={18} className="text-zinc-400" />;
}

export function SessionsSection() {
  const qc = useQueryClient();

  const { data: sessions, isLoading } = useQuery<Session[]>({
    queryKey: ['sessions'],
    queryFn: () => authService.getSessions() as Promise<Session[]>,
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => authService.revokeSession(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });

  return (
    <div>
      <h2 className="mb-2 text-xl font-semibold text-white">Aktif Oturumlar</h2>
      <p className="mb-6 text-sm text-zinc-400">
        Hesabınıza şu anda erişimi olan cihazlar ve konumlar.
      </p>

      {isLoading && (
        <div className="flex items-center gap-2 text-zinc-400">
          <Loader2 className="animate-spin" size={18} />
          <span className="text-sm">Yükleniyor…</span>
        </div>
      )}

      {sessions && sessions.length === 0 && (
        <p className="text-sm text-zinc-500">Aktif oturum bulunamadı.</p>
      )}

      <div className="flex flex-col gap-3 max-w-lg">
        {sessions?.map((session) => (
          <div
            key={session.id}
            className="flex items-center gap-4 rounded-xl bg-surface-800 px-4 py-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-700">
              {deviceIcon(session.userAgent)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-white">
                  {session.deviceInfo || 'Bilinmeyen Cihaz'}
                </p>
                {session.isCurrent && (
                  <span className="shrink-0 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Bu cihaz
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500">
                {session.ipAddress} ·{' '}
                {new Date(session.createdAt).toLocaleDateString('tr-TR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            {!session.isCurrent && (
              <button
                onClick={() => revokeMutation.mutate(session.id)}
                disabled={revokeMutation.isPending}
                className="shrink-0 rounded p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                title="Oturumu sonlandır"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
