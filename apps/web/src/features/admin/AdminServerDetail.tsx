'use client';

import { useState, useEffect } from 'react';
import { adminService } from '@/services/admin.service';
import { ArrowLeft, Server, Users, Hash, Shield, Ban, Mail, Sparkles, Globe, Calendar, BadgeCheck } from 'lucide-react';
import InternalNotes from './InternalNotes';
import { ServerVerificationBadge } from '@/components/ui/ServerVerificationBadge';

interface ServerDetail {
  id: string;
  name: string;
  description: string | null;
  iconKey: string | null;
  bannerKey: string | null;
  ownerId: string;
  boostCount: number;
  boostLevel: number;
  isDiscoverable: boolean;
  verificationStatus: string;
  vanityUrl: string | null;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; username: string; tag: string; avatarKey: string | null };
  _count: {
    members: number;
    channels: number;
    roles: number;
    bans: number;
    invites: number;
    emojis: number;
  };
  reportCount: number;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

interface AdminServerDetailProps {
  serverId: string;
  onBack: () => void;
}

export default function AdminServerDetail({ serverId, onBack }: AdminServerDetailProps) {
  const [server, setServer] = useState<ServerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await adminService.getServerDetail(serverId);
        setServer(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Sunucu detayları yüklenemedi');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [serverId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Geri
        </button>
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-6">
          <div className="h-8 w-48 bg-zinc-700/50 rounded animate-pulse mb-4" />
          <div className="h-4 w-full bg-zinc-700/50 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !server) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Geri
        </button>
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-sm text-red-400">
          {error || 'Sunucu bulunamadı'}
        </div>
      </div>
    );
  }

  const stats = [
    { icon: Users, label: 'Üye', value: server._count.members, color: 'text-blue-400' },
    { icon: Hash, label: 'Kanal', value: server._count.channels, color: 'text-emerald-400' },
    { icon: Shield, label: 'Rol', value: server._count.roles, color: 'text-purple-400' },
    { icon: Ban, label: 'Ban', value: server._count.bans, color: 'text-red-400' },
    { icon: Mail, label: 'Davet', value: server._count.invites, color: 'text-cyan-400' },
    { icon: Sparkles, label: 'Emoji', value: server._count.emojis, color: 'text-yellow-400' },
  ];

  return (
    <div className="space-y-4">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Sunuculara Dön
      </button>

      {/* Header */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-zinc-700 flex items-center justify-center text-2xl text-white font-bold shrink-0">
            {server.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-white truncate flex items-center gap-2">
              {server.name}
              <ServerVerificationBadge status={server.verificationStatus} size={18} />
            </h2>
            {server.description && (
              <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{server.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
              <span className="font-mono">{server.id}</span>
              {server.vanityUrl && (
                <span className="text-indigo-400">/{server.vanityUrl}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-3 text-center">
            <s.icon className={`w-5 h-5 mx-auto mb-1 ${s.color}`} />
            <p className="text-lg font-bold text-white">{s.value}</p>
            <p className="text-xs text-zinc-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Server Info */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300">Sunucu Bilgileri</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Sahip</span>
              <span className="text-white">
                {server.owner.username}<span className="text-zinc-500">#{server.owner.tag}</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Boost</span>
              <span className="text-purple-400">Lv{server.boostLevel} ({server.boostCount} boost)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Keşif</span>
              {server.isDiscoverable ? (
                <span className="text-green-400 flex items-center gap-1"><Globe className="w-3 h-3" /> Açık</span>
              ) : (
                <span className="text-zinc-500">Kapalı</span>
              )}
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Raporlar</span>
              <span className={server.reportCount > 0 ? 'text-red-400' : 'text-zinc-400'}>
                {server.reportCount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Doğrulama</span>
              <select
                value={server.verificationStatus}
                onChange={async (e) => {
                  try {
                    await adminService.updateServerVerification(server.id, e.target.value);
                    setServer({ ...server, verificationStatus: e.target.value });
                  } catch {}
                }}
                className="bg-zinc-700 border border-zinc-600 rounded px-2 py-0.5 text-xs text-white"
              >
                <option value="NONE">Yok</option>
                <option value="VERIFIED">Doğrulanmış</option>
                <option value="OFFICIAL">Resmi</option>
                <option value="CREATOR">İçerik Üretici</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300">Tarihler</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Oluşturma</span>
              <span className="text-zinc-300">{formatDate(server.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Son Güncelleme</span>
              <span className="text-zinc-300">{formatDate(server.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Internal Notes */}
      <InternalNotes targetType="SERVER" targetId={serverId} />
    </div>
  );
}
