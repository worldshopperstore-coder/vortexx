'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Users, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl } from '@/lib/utils';
import { ServerVerificationBadge } from '@/components/ui/ServerVerificationBadge';

interface InvitePreview {
  code: string;
  server: {
    id: string;
    name: string;
    iconKey: string | null;
    description: string | null;
    verificationStatus?: string;
    _count: { members: number };
  };
  expiresAt: string | null;
}

export default function InvitePreviewPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();

  const { data: preview, isLoading, error } = useQuery<InvitePreview>({
    queryKey: ['invite-preview', code],
    queryFn: async () => {
      const { data } = await api.get(`/servers/invite-preview/${code}`);
      return data as InvitePreview;
    },
    enabled: !!code,
    retry: false,
  });

  const joinMutation = useMutation({
    mutationFn: () => api.post(`/servers/join/${code}`),
    onSuccess: (res: any) => {
      const serverId = res?.data?.server?.id ?? preview?.server?.id;
      if (serverId) {
        router.push(`/servers/${serverId}`);
      } else {
        router.push('/');
      }
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-950">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-950">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h1 className="text-xl font-bold text-white mb-2">Davet Bulunamadı</h1>
          <p className="text-zinc-400 mb-6">Bu davet geçersiz veya süresi dolmuş olabilir.</p>
          <button onClick={() => router.push('/')} className="btn btn-primary">
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  const { server } = preview;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-950">
      <div className="w-full max-w-sm rounded-2xl bg-surface-800 p-8 shadow-2xl text-center">
        {/* Server icon */}
        <div className="flex justify-center mb-4">
          {server.iconKey ? (
            <img
              src={buildStorageUrl(server.iconKey) ?? ''}
              alt={server.name}
              className="h-20 w-20 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-surface-700 text-3xl font-bold text-white">
              {server.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Server info */}
        <p className="text-xs uppercase tracking-wider text-zinc-400 mb-1">Bir sunucuya davet edildiniz</p>
        <h1 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          {server.name}
          <ServerVerificationBadge status={server.verificationStatus ?? 'NONE'} size={20} />
        </h1>

        {server.description && (
          <p className="text-sm text-zinc-400 mb-3">{server.description}</p>
        )}

        <div className="flex items-center justify-center gap-1.5 text-sm text-zinc-500 mb-6">
          <Users size={14} />
          <span>{server._count.members} üye</span>
        </div>

        {preview.expiresAt && (
          <p className="text-xs text-zinc-500 mb-4">
            Davet süresi: {new Date(preview.expiresAt).toLocaleString('tr-TR')}
          </p>
        )}

        {/* Join button */}
        <button
          onClick={() => joinMutation.mutate()}
          disabled={joinMutation.isPending}
          className="btn btn-primary w-full flex items-center justify-center gap-2 py-3 text-base font-semibold"
        >
          {joinMutation.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <ArrowRight size={18} />
              Sunucuya Katıl
            </>
          )}
        </button>

        {joinMutation.isError && (
          <p className="mt-3 text-sm text-red-400">
            Katılırken bir hata oluştu. Zaten üye olabilirsiniz.
          </p>
        )}
      </div>
    </div>
  );
}
