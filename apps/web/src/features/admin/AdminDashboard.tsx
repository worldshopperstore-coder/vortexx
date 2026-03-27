'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { adminService } from '@/services/admin.service';
import {
  Users, Server, CreditCard, AlertTriangle,
  MessageSquare, Hash, Shield, TrendingUp,
  TrendingDown, Activity, CheckCircle, Zap, DollarSign, BarChart3,
} from 'lucide-react';

interface DashboardStats {
  users: { total: number; active24h: number; disabled: number; premium: number };
  servers: { total: number };
  subscriptions: { active: number };
  reports: { pending: number; total: number };
  content: { messages: number; channels: number };
}

interface RecentReport {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  createdAt: string;
  reporter: { id: string; username: string; tag: string; avatarKey: string | null };
}

interface RecentUser {
  id: string;
  username: string;
  tag: string;
  email: string;
  avatarKey: string | null;
  premiumTier: string;
  role: string;
  isVerified: boolean;
  isDisabled: boolean;
  createdAt: string;
}

interface ExtendedKpi {
  activity: { dau: number; wau: number; mau: number };
  premium: {
    totalPremium: number; activeSubscriptions: number;
    newSubsThisMonth: number; canceledThisMonth: number;
    conversionRate: number; churnRate: number; monthlyRevenue: number;
  };
  verification: { verifiedUsers: number; verifiedServers: number };
  reports: { thisWeek: number; lastWeek: number; thisMonth: number; trendPercent: number };
  servers: { total: number; discoverable: number };
  boosts: { active: number };
}

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType;
  label: string;
  value: number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 flex items-start gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value.toLocaleString('tr-TR')}</p>
        <p className="text-sm text-zinc-400">{label}</p>
        {sub && <p className="text-xs text-zinc-500 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    users: { total: 0, active24h: 0, disabled: 0, premium: 0 },
    servers: { total: 0 },
    subscriptions: { active: 0 },
    reports: { pending: 0, total: 0 },
    content: { messages: 0, channels: 0 },
  });
  const [reports, setReports] = useState<RecentReport[]>([]);
  const [users, setUsers] = useState<RecentUser[]>([]);
  const [kpi, setKpi] = useState<ExtendedKpi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [s, r, u, k] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getRecentReports(5),
          adminService.getRecentUsers(5),
          adminService.getExtendedKpi().catch(() => null),
        ]);
        if (!s || !s.users) {
          setError('Dashboard verisi beklenmeyen formatta');
          return;
        }
        setStats(s);
        setReports(Array.isArray(r) ? r : r?.data ?? []);
        setUsers(Array.isArray(u) ? u : u?.data ?? []);
        if (k) setKpi(k);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Veriler yüklenemedi');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-400" />
          Admin Dashboard
        </h1>
        <span className="text-xs text-zinc-500">
          Son güncelleme: {formatDate(new Date().toISOString())}
        </span>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/admin" className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white">
          Dashboard
        </Link>
        <Link href="/admin/users" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Kullanıcılar
        </Link>
        <Link href="/admin/servers" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Sunucular
        </Link>
        <Link href="/admin/reports" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Raporlar
        </Link>
        <Link href="/admin/audit-logs" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Audit Log
        </Link>
        <Link href="/admin/content" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          İçerik
        </Link>
        <Link href="/admin/roles" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Roller
        </Link>
        <Link href="/admin/report-queue" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Rapor Kuyruğu
        </Link>
        <Link href="/admin/moderation" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Moderasyon
        </Link>
        <Link href="/admin/moderation-history" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Mod Geçmişi
        </Link>
        <Link href="/admin/appeals" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          İtirazlar
        </Link>
        <Link href="/admin/verification" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Doğrulama
        </Link>
        <Link href="/admin/link-moderation" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Link Moderasyon
        </Link>
        <Link href="/admin/content-review" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          İçerik İnceleme
        </Link>
        <Link href="/admin/security" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Güvenlik
        </Link>
        <Link href="/admin/premium" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Premium
        </Link>
        <Link href="/admin/cosmetics" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Kozmetik
        </Link>
        <Link href="/admin/features" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Özellikler
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Toplam Kullanıcı" value={stats?.users?.total ?? 0}
          sub={`${stats?.users?.active24h ?? 0} aktif (24s)`} color="bg-blue-600" />
        <StatCard icon={Server} label="Toplam Sunucu" value={stats?.servers?.total ?? 0}
          color="bg-emerald-600" />
        <StatCard icon={CreditCard} label="Premium Kullanıcı" value={stats?.users?.premium ?? 0}
          sub={`${stats?.subscriptions?.active ?? 0} aktif abonelik`} color="bg-amber-600" />
        <StatCard icon={AlertTriangle} label="Bekleyen Rapor" value={stats?.reports?.pending ?? 0}
          sub={`${stats?.reports?.total ?? 0} toplam rapor`} color="bg-red-600" />
        <StatCard icon={MessageSquare} label="Toplam Mesaj" value={stats?.content?.messages ?? 0}
          color="bg-purple-600" />
        <StatCard icon={Hash} label="Toplam Kanal" value={stats?.content?.channels ?? 0}
          color="bg-cyan-600" />
        <StatCard icon={TrendingUp} label="Aktif Abonelik" value={stats?.subscriptions?.active ?? 0}
          color="bg-yellow-600" />
        <StatCard icon={Users} label="Devre Dışı Hesap" value={stats?.users?.disabled ?? 0}
          color="bg-zinc-600" />
      </div>

      {/* KPI Section */}
      {kpi && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Detaylı KPI Metrikleri
          </h2>

          {/* Activity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard icon={Activity} label="DAU (Günlük Aktif)" value={kpi.activity.dau} color="bg-blue-600" />
            <KpiCard icon={Activity} label="WAU (Haftalık Aktif)" value={kpi.activity.wau} color="bg-blue-500" />
            <KpiCard icon={Activity} label="MAU (Aylık Aktif)" value={kpi.activity.mau} color="bg-blue-400" />
          </div>

          {/* Premium & Revenue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={CreditCard} label="Premium Dönüşüm" value={`%${kpi.premium.conversionRate}`} color="bg-amber-600"
              sub={`${kpi.premium.totalPremium} premium / ${stats?.users?.total ?? 0} toplam`} />
            <KpiCard icon={DollarSign} label="Aylık Gelir" value={formatCurrency(kpi.premium.monthlyRevenue)} color="bg-emerald-600" />
            <KpiCard icon={TrendingUp} label="Yeni Abone (30g)" value={kpi.premium.newSubsThisMonth} color="bg-green-600" />
            <KpiCard icon={TrendingDown} label="Churn Oranı" value={`%${kpi.premium.churnRate}`} color="bg-red-600"
              sub={`${kpi.premium.canceledThisMonth} iptal (30g)`} />
          </div>

          {/* Verification & Reports */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={CheckCircle} label="Doğrulanmış Kullanıcı" value={kpi.verification.verifiedUsers} color="bg-indigo-600" />
            <KpiCard icon={CheckCircle} label="Keşedilebilir Sunucu" value={kpi.verification.verifiedServers} color="bg-indigo-500" />
            <KpiCard icon={AlertTriangle} label="Rapor (Bu Hafta)" value={kpi.reports.thisWeek} color="bg-orange-600"
              sub={trendLabel(kpi.reports.trendPercent)} />
            <KpiCard icon={Zap} label="Aktif Boost" value={kpi.boosts.active} color="bg-purple-600" />
          </div>
        </div>
      )}

      {/* Recent Reports & Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reports */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Son Raporlar
          </h2>
          {reports.length === 0 ? (
            <p className="text-sm text-zinc-500">Bekleyen rapor yok</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="flex items-center justify-between bg-zinc-900/50 rounded-lg p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{r.reason}</p>
                    <p className="text-xs text-zinc-500">
                      {r.targetType} • {r.reporter.username}#{r.reporter.tag} • {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            Son Kayıt Olan Kullanıcılar
          </h2>
          {users.length === 0 ? (
            <p className="text-sm text-zinc-500">Henüz kullanıcı yok</p>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between bg-zinc-900/50 rounded-lg p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs text-white font-medium shrink-0">
                      {u.username[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">
                        {u.username}
                        <span className="text-zinc-500">#{u.tag}</span>
                      </p>
                      <p className="text-xs text-zinc-500">{formatDate(u.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {u.premiumTier !== 'NONE' && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500/20 text-amber-400">
                        {u.premiumTier === 'VORTEX_ULTRA' ? 'Ultra' : 'Plus'}
                      </span>
                    )}
                    {u.isDisabled && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                        Devre Dışı
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 flex items-start gap-3">
      <div className={`p-2.5 rounded-lg ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-xl font-bold text-white">
          {typeof value === 'number' ? value.toLocaleString('tr-TR') : value}
        </p>
        <p className="text-xs text-zinc-400">{label}</p>
        {sub && <p className="text-xs text-zinc-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency', currency: 'TRY', minimumFractionDigits: 2,
  }).format(amount / 100);
}

function trendLabel(percent: number) {
  if (percent === 0) return 'Değişim yok';
  const arrow = percent > 0 ? '↑' : '↓';
  return `${arrow} %${Math.abs(percent)} (geçen haftaya göre)`;
}
