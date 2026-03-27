'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  ArrowLeft, Shield, CreditCard, MessageSquare,
  Server, AlertTriangle, Calendar, Mail, User,
  VolumeX, Timer, Ban, ShieldOff, Clock, Award, Plus, X,
} from 'lucide-react';
import InternalNotes from './InternalNotes';

interface UserDetail {
  id: string;
  username: string;
  tag: string;
  email: string;
  displayName: string | null;
  avatarKey: string | null;
  bannerKey: string | null;
  bio: string | null;
  premiumTier: string;
  role: string;
  isVerified: boolean;
  isDisabled: boolean;
  customStatus: string | null;
  createdAt: string;
  lastSeen: string | null;
  _count: {
    messages: number;
    ownedServers: number;
    serverMemberships: number;
    reports: number;
  };
  badges: string;
  subscription: {
    id: string;
    plan: string;
    status: string;
    currentPeriodEnd: string;
  } | null;
}

const ROLES = ['USER', 'SUPPORT', 'MODERATOR', 'ADMIN'] as const;

const ALL_BADGES: { key: string; label: string; color: string }[] = [
  { key: 'verified', label: 'Doğrulanmış', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { key: 'partner', label: 'Partner', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  { key: 'moderator', label: 'Moderatör', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  { key: 'developer', label: 'Geliştirici', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  { key: 'contributor', label: 'Katkıcı', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
  { key: 'bug_hunter', label: 'Bug Avcısı', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  { key: 'early_supporter', label: 'Erken Destekçi', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  { key: 'booster', label: 'Booster', color: 'bg-pink-500/20 text-pink-400 border-pink-500/30' },
];

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-500/20 text-red-400 border-red-500/30',
  MODERATOR: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  SUPPORT: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  USER: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

interface AdminUserDetailProps {
  userId: string;
  onBack: () => void;
}

export default function AdminUserDetail({ userId, onBack }: AdminUserDetailProps) {
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'role' | 'disable' | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [userBadges, setUserBadges] = useState<string[]>([]);
  const [badgeLoading, setBadgeLoading] = useState(false);
  const [addBadgeKey, setAddBadgeKey] = useState('');

  useEffect(() => {
    loadUser();
  }, [userId]);

  async function loadUser() {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getUserDetail(userId);
      setUser(data);
      setSelectedRole(data.role);
      try { setUserBadges(JSON.parse(data.badges || '[]')); } catch { setUserBadges([]); }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Kullanıcı yüklenemedi');
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange() {
    if (!user || selectedRole === user.role) return;
    setActionLoading(true);
    try {
      const updated = await adminService.updateUserRole(user.id, selectedRole);
      setUser((prev) => prev ? { ...prev, role: updated.role } : prev);
      setConfirmAction(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Rol güncellenemedi');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleToggleDisabled() {
    if (!user) return;
    setActionLoading(true);
    try {
      const updated = await adminService.toggleUserDisabled(user.id, !user.isDisabled);
      setUser((prev) => prev ? { ...prev, isDisabled: updated.isDisabled } : prev);
      setConfirmAction(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Durum güncellenemedi');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAddBadge() {
    if (!user || !addBadgeKey) return;
    setBadgeLoading(true);
    try {
      const res = await adminService.addBadge(user.id, addBadgeKey);
      setUserBadges(res.badges);
      setAddBadgeKey('');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Rozet eklenemedi');
    } finally {
      setBadgeLoading(false);
    }
  }

  async function handleRemoveBadge(badge: string) {
    if (!user) return;
    setBadgeLoading(true);
    try {
      const res = await adminService.removeBadge(user.id, badge);
      setUserBadges(res.badges);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Rozet kaldırılamadı');
    } finally {
      setBadgeLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Geri
        </button>
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-6 bg-zinc-700/50 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="space-y-4">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Geri
        </button>
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400">{error}</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kullanıcı Listesi
      </button>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">{error}</div>
      )}

      {/* Profile Header */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-indigo-600/30 to-purple-600/30" />
        <div className="px-6 pb-6 -mt-8">
          <div className="flex items-end gap-4">
            <div className="w-16 h-16 rounded-full bg-zinc-700 border-4 border-zinc-800 flex items-center justify-center text-xl text-white font-bold shrink-0">
              {user.username[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0 pt-8">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-white">
                  {user.displayName || user.username}
                  <span className="text-zinc-500 font-normal">#{user.tag}</span>
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${ROLE_COLORS[user.role] || ROLE_COLORS.USER}`}>
                  {user.role}
                </span>
                {user.isVerified && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30">Doğrulanmış</span>
                )}
                {user.isDisabled && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400 border border-red-500/30">Devre Dışı</span>
                )}
              </div>
              {user.bio && <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{user.bio}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Info */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Bilgiler</h3>
          <InfoRow icon={Mail} label="E-posta" value={user.email} />
          <InfoRow icon={User} label="Kullanıcı Adı" value={`${user.username}#${user.tag}`} />
          <InfoRow icon={Calendar} label="Kayıt Tarihi" value={formatDate(user.createdAt)} />
          <InfoRow icon={Calendar} label="Son Görülme" value={user.lastSeen ? formatDate(user.lastSeen) : 'Bilinmiyor'} />
          <InfoRow icon={CreditCard} label="Premium" value={user.premiumTier} />
          {user.customStatus && <InfoRow icon={User} label="Durum" value={user.customStatus} />}
        </div>

        {/* Stats */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">İstatistikler</h3>
          <div className="grid grid-cols-2 gap-3">
            <StatBox icon={MessageSquare} label="Mesaj" value={user._count.messages} color="text-purple-400" />
            <StatBox icon={Server} label="Sahip Sunucu" value={user._count.ownedServers} color="text-emerald-400" />
            <StatBox icon={Shield} label="Üyelik" value={user._count.serverMemberships} color="text-blue-400" />
            <StatBox icon={AlertTriangle} label="Rapor" value={user._count.reports} color="text-red-400" />
          </div>

          {user.subscription && (
            <div className="mt-3 p-3 bg-zinc-900/50 rounded-lg">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Aktif Abonelik</p>
              <p className="text-sm text-white">{user.subscription.plan} — <span className="text-emerald-400">{user.subscription.status}</span></p>
              <p className="text-xs text-zinc-500 mt-1">Bitiş: {formatDate(user.subscription.currentPeriodEnd)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">İşlemler</h3>

        {/* Role Change */}
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm text-zinc-400 shrink-0">Rol Değiştir:</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {selectedRole !== user.role && (
            confirmAction === 'role' ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-yellow-400">Emin misiniz?</span>
                <button
                  onClick={handleRoleChange}
                  disabled={actionLoading}
                  className="px-3 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-50 transition-colors"
                >
                  {actionLoading ? 'İşleniyor...' : 'Onayla'}
                </button>
                <button
                  onClick={() => { setConfirmAction(null); setSelectedRole(user.role); }}
                  className="px-3 py-1 text-xs bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors"
                >
                  İptal
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmAction('role')}
                className="px-3 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
              >
                Güncelle
              </button>
            )
          )}
        </div>

        {/* Disable/Enable */}
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm text-zinc-400 shrink-0">Hesap Durumu:</label>
          {confirmAction === 'disable' ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-yellow-400">
                {user.isDisabled ? 'Hesap aktifleştirilecek.' : 'Hesap devre dışı bırakılacak.'}
              </span>
              <button
                onClick={handleToggleDisabled}
                disabled={actionLoading}
                className={`px-3 py-1 text-xs text-white rounded-lg disabled:opacity-50 transition-colors ${
                  user.isDisabled ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                {actionLoading ? 'İşleniyor...' : 'Onayla'}
              </button>
              <button
                onClick={() => setConfirmAction(null)}
                className="px-3 py-1 text-xs bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors"
              >
                İptal
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmAction('disable')}
              className={`px-3 py-1 text-xs text-white rounded-lg transition-colors ${
                user.isDisabled ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
              }`}
            >
              {user.isDisabled ? 'Aktifleştir' : 'Devre Dışı Bırak'}
            </button>
          )}
        </div>
      </div>

      {/* Badge Management */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
          <Award className="w-4 h-4" /> Rozetler
        </h3>

        {/* Current badges */}
        <div className="flex flex-wrap gap-2">
          {userBadges.length === 0 ? (
            <span className="text-sm text-zinc-500">Rozet yok</span>
          ) : (
            userBadges.map((b) => {
              const cfg = ALL_BADGES.find((ab) => ab.key === b);
              return (
                <span
                  key={b}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                    cfg?.color || 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30'
                  }`}
                >
                  {cfg?.label || b}
                  <button
                    onClick={() => handleRemoveBadge(b)}
                    disabled={badgeLoading}
                    className="ml-0.5 hover:text-white transition-colors disabled:opacity-50"
                    title="Kaldır"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })
          )}
        </div>

        {/* Add badge */}
        {(() => {
          const available = ALL_BADGES.filter((ab) => !userBadges.includes(ab.key));
          if (available.length === 0) return null;
          return (
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={addBadgeKey}
                onChange={(e) => setAddBadgeKey(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">Rozet seç...</option>
                {available.map((ab) => (
                  <option key={ab.key} value={ab.key}>{ab.label}</option>
                ))}
              </select>
              <button
                onClick={handleAddBadge}
                disabled={badgeLoading || !addBadgeKey}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-50 transition-colors"
              >
                <Plus className="w-3 h-3" /> Ekle
              </button>
            </div>
          );
        })()}
      </div>

      {/* Moderation History */}
      <UserModerationHistory userId={userId} />

      {/* Internal Notes */}
      <InternalNotes targetType="USER" targetId={userId} />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-zinc-500 shrink-0" />
      <span className="text-sm text-zinc-500 w-28 shrink-0">{label}</span>
      <span className="text-sm text-white truncate">{value}</span>
    </div>
  );
}

function StatBox({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number; color: string }) {
  return (
    <div className="bg-zinc-900/50 rounded-lg p-3 text-center">
      <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
      <p className="text-lg font-bold text-white">{value.toLocaleString('tr-TR')}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

/* ── Moderation History Section ─────────────────────────────────── */

const MOD_TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  WARN:    { label: 'Uyarı',       color: 'text-yellow-400', bg: 'bg-yellow-500/15', icon: AlertTriangle },
  MUTE:    { label: 'Sustur',      color: 'text-orange-400', bg: 'bg-orange-500/15', icon: VolumeX },
  TIMEOUT: { label: 'Zaman Aşımı', color: 'text-blue-400',   bg: 'bg-blue-500/15',   icon: Timer },
  SUSPEND: { label: 'Askıya Al',   color: 'text-purple-400', bg: 'bg-purple-500/15', icon: ShieldOff },
  BAN:     { label: 'Yasakla',     color: 'text-red-400',    bg: 'bg-red-500/15',    icon: Ban },
};

function fmtDuration(mins: number | null) {
  if (!mins) return 'Kalıcı';
  if (mins < 60) return `${mins} dk`;
  if (mins < 1440) return `${Math.round(mins / 60)} saat`;
  return `${Math.round(mins / 1440)} gün`;
}

function UserModerationHistory({ userId }: { userId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['user-mod-history', userId],
    queryFn: () => adminService.getUserModerationHistory(userId),
  });

  const actions = data?.actions ?? [];
  const summary = data?.summary ?? { total: 0, active: 0, revoked: 0, byType: {} };

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">
          Moderasyon Geçmişi
        </h3>
        {summary.total > 0 && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{summary.total} toplam</span>
            <span className="text-green-400">{summary.active} aktif</span>
            <span className="text-zinc-500">{summary.revoked} iptal</span>
          </div>
        )}
      </div>

      {/* Type summary badges */}
      {summary.total > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(summary.byType as Record<string, number>).map(([type, count]) => {
            const cfg = MOD_TYPE_CONFIG[type];
            if (!cfg) return null;
            return (
              <span key={type} className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color} ${cfg.bg}`}>
                <cfg.icon className="w-3 h-3" /> {cfg.label}: {count}
              </span>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-6 text-zinc-500 text-sm">Yükleniyor…</div>
      ) : actions.length === 0 ? (
        <div className="text-center py-6 text-zinc-500 text-sm">Bu kullanıcıya ait moderasyon kaydı yok</div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {actions.map((a: any) => {
            const cfg = MOD_TYPE_CONFIG[a.type] ?? MOD_TYPE_CONFIG.WARN;
            const Icon = cfg.icon;
            return (
              <div key={a.id} className={`flex items-start gap-3 p-3 rounded-lg border ${a.isActive ? 'border-zinc-700/50 bg-zinc-900/30' : 'border-zinc-700/20 bg-zinc-900/10 opacity-60'}`}>
                <div className={`w-8 h-8 rounded-full ${cfg.bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                    {a.isActive ? (
                      <span className="text-green-400 text-xs">Aktif</span>
                    ) : (
                      <span className="text-zinc-500 text-xs">İptal</span>
                    )}
                    <span className="text-xs text-zinc-500 flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" /> {fmtDuration(a.duration)}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-300 line-clamp-1">{a.reason}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {a.actor?.username}#{a.actor?.tag} — {formatDate(a.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
