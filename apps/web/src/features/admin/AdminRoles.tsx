'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, ShieldCheck, ShieldAlert, Check, X } from 'lucide-react';
import { AdminRole, AdminPermission, ADMIN_ROLE_PERMISSIONS } from '@vortex/types';

const ROLE_META: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  [AdminRole.ADMIN]: { label: 'Admin', color: 'text-red-400 bg-red-500/20', icon: ShieldAlert },
  [AdminRole.MODERATOR]: { label: 'Moderatör', color: 'text-blue-400 bg-blue-500/20', icon: ShieldCheck },
  [AdminRole.SUPPORT]: { label: 'Destek', color: 'text-emerald-400 bg-emerald-500/20', icon: Shield },
  [AdminRole.FINANCE]: { label: 'Finans', color: 'text-amber-400 bg-amber-500/20', icon: Shield },
  [AdminRole.CONTENT_REVIEWER]: { label: 'İçerik Denetçi', color: 'text-purple-400 bg-purple-500/20', icon: Shield },
  [AdminRole.TRUST_SAFETY]: { label: 'Güven & Güvenlik', color: 'text-cyan-400 bg-cyan-500/20', icon: ShieldCheck },
  [AdminRole.USER]: { label: 'Kullanıcı', color: 'text-zinc-400 bg-zinc-500/20', icon: Shield },
};

const PERMISSION_LABELS: Record<string, string> = {
  [AdminPermission.VIEW_DASHBOARD]: 'Dashboard Görüntüle',
  [AdminPermission.MANAGE_USERS]: 'Kullanıcı Yönetimi',
  [AdminPermission.MANAGE_ROLES]: 'Rol Yönetimi',
  [AdminPermission.MANAGE_SERVERS]: 'Sunucu Yönetimi',
  [AdminPermission.MANAGE_REPORTS]: 'Rapor Yönetimi',
  [AdminPermission.VIEW_AUDIT_LOGS]: 'Audit Log Görüntüle',
  [AdminPermission.MODERATE_CONTENT]: 'İçerik Moderasyonu',
  [AdminPermission.MANAGE_PREMIUM]: 'Premium Yönetimi',
  [AdminPermission.MANAGE_VERIFICATION]: 'Doğrulama Yönetimi',
  [AdminPermission.VIEW_FINANCE]: 'Finans Görüntüle',
  [AdminPermission.MANAGE_FEATURE_FLAGS]: 'Özellik Bayrakları',
};

const ROLES_ORDER = [
  AdminRole.ADMIN,
  AdminRole.MODERATOR,
  AdminRole.TRUST_SAFETY,
  AdminRole.CONTENT_REVIEWER,
  AdminRole.SUPPORT,
  AdminRole.FINANCE,
  AdminRole.USER,
];

const ALL_PERMISSIONS = Object.values(AdminPermission);

export default function AdminRoles() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-400" />
          Rol & Yetki Yönetimi
        </h1>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/admin" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Dashboard
        </Link>
        <Link href="/admin/users" className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 transition-colors">
          Kullanıcılar
        </Link>
        <Link href="/admin/roles" className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white">
          Roller
        </Link>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {ROLES_ORDER.map((role) => {
          const meta = ROLE_META[role];
          const perms = ADMIN_ROLE_PERMISSIONS[role] ?? [];
          const Icon = meta.icon;
          const isSelected = selectedRole === role;

          return (
            <button
              key={role}
              onClick={() => setSelectedRole(isSelected ? null : role)}
              className={`text-left bg-zinc-800/60 border rounded-xl p-5 transition-all hover:border-zinc-600 ${
                isSelected ? 'border-indigo-500 ring-1 ring-indigo-500/50' : 'border-zinc-700/50'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg ${meta.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{meta.label}</p>
                  <p className="text-xs text-zinc-500">{role}</p>
                </div>
              </div>
              <p className="text-xs text-zinc-400">
                {perms.length === ALL_PERMISSIONS.length
                  ? 'Tüm yetkiler'
                  : `${perms.length} / ${ALL_PERMISSIONS.length} yetki`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Permission Matrix Table */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-zinc-700/50">
          <h2 className="text-lg font-semibold text-white">Permission Matrix</h2>
          <p className="text-sm text-zinc-400 mt-1">Rol bazlı yetki dağılımı</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-700/50">
                <th className="text-left p-3 text-zinc-400 font-medium sticky left-0 bg-zinc-800/90 min-w-[180px]">
                  Yetki
                </th>
                {ROLES_ORDER.map((role) => {
                  const meta = ROLE_META[role];
                  return (
                    <th key={role} className="p-3 text-center min-w-[100px]">
                      <span className={`text-xs font-medium ${meta.color.split(' ')[0]}`}>
                        {meta.label}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {ALL_PERMISSIONS.map((perm) => (
                <tr
                  key={perm}
                  className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors"
                >
                  <td className="p-3 text-zinc-300 sticky left-0 bg-zinc-800/90">
                    <span className="text-xs">{PERMISSION_LABELS[perm] ?? perm}</span>
                  </td>
                  {ROLES_ORDER.map((role) => {
                    const has = (ADMIN_ROLE_PERMISSIONS[role] ?? []).includes(perm);
                    return (
                      <td key={role} className="p-3 text-center">
                        {has ? (
                          <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-zinc-600 mx-auto" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Detail Panel */}
      {selectedRole && (
        <div className="bg-zinc-800/60 border border-indigo-500/30 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            {(() => {
              const meta = ROLE_META[selectedRole];
              const Icon = meta.icon;
              return (
                <>
                  <div className={`p-2 rounded-lg ${meta.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{meta.label}</h3>
                    <p className="text-xs text-zinc-500">{selectedRole}</p>
                  </div>
                </>
              );
            })()}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {ALL_PERMISSIONS.map((perm) => {
              const has = (ADMIN_ROLE_PERMISSIONS[selectedRole] ?? []).includes(perm);
              return (
                <div
                  key={perm}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                    has
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-zinc-900/50 text-zinc-600 border border-zinc-700/30'
                  }`}
                >
                  {has ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
                  {PERMISSION_LABELS[perm] ?? perm}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
