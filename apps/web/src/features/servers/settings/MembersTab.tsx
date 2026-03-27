'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserX, ShieldAlert, Tag, X, Check } from 'lucide-react';
import { api } from '@/services/api';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl, cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui.store';

interface ServerMember {
  userId: string;
  nickname: string | null;
  isOwner: boolean;
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarKey: string | null;
    status: string;
  };
  roles: { id: string; name: string; color: string | number | null }[];
}

interface Role {
  id: string;
  name: string;
  color: string | number | null;
  isDefault: boolean;
}

interface MembersTabProps {
  serverId: string;
}

export function MembersTab({ serverId }: MembersTabProps) {
  const qc = useQueryClient();
  const openProfileModal = useUIStore((s) => s.openProfileModal);
  const [roleDropdownFor, setRoleDropdownFor] = useState<string | null>(null);

  const { data: members = [] } = useQuery<ServerMember[]>({
    queryKey: ['members', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/members`);
      return data as ServerMember[];
    },
  });

  const { data: allRoles = [] } = useQuery<Role[]>({
    queryKey: ['roles', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/roles`);
      return data as Role[];
    },
  });

  const customRoles = allRoles.filter((r) => !r.isDefault);

  const kickMutation = useMutation({
    mutationFn: (userId: string) => api.delete(`/servers/${serverId}/members/${userId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members', serverId] }),
  });

  const banMutation = useMutation({
    mutationFn: (userId: string) => api.post(`/servers/${serverId}/bans/${userId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members', serverId] });
      qc.invalidateQueries({ queryKey: ['bans', serverId] });
    },
  });

  const assignRoleMutation = useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      api.post(`/servers/${serverId}/members/${userId}/roles/${roleId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members', serverId] }),
  });

  const removeRoleMutation = useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      api.delete(`/servers/${serverId}/members/${userId}/roles/${roleId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['members', serverId] }),
  });

  const confirmKick = (member: ServerMember) => {
    if (window.confirm(`${member.user.username} üyeyi sunucudan atmak istiyor musunuz?`)) {
      kickMutation.mutate(member.userId);
    }
  };

  const confirmBan = (member: ServerMember) => {
    if (window.confirm(`${member.user.username} üyeyi sunucudan yasaklamak istiyor musunuz?`)) {
      banMutation.mutate(member.userId);
    }
  };

  const getRoleColor = (role: { color: string | number | null }) => {
    if (!role.color) return '#99aab5';
    if (typeof role.color === 'number') return role.color ? `#${role.color.toString(16).padStart(6, '0')}` : '#99aab5';
    return role.color;
  };

  const memberHasRole = (member: ServerMember, roleId: string) =>
    member.roles.some((r) => r.id === roleId);

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">Üyeler — {members.length}</h2>
      <div className="flex flex-col gap-1 max-w-lg">
        {members.map((m) => (
          <div
            key={m.userId}
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-700 transition-colors"
          >
            <Avatar
              src={buildStorageUrl(m.user.avatarKey)}
              username={m.user.username}
              size={36}
              onClick={() => openProfileModal(m.userId)}
              className="cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {m.nickname ?? m.user.displayName ?? m.user.username}
              </p>
              <p className="text-xs text-zinc-500">
                {m.user.username}
                {m.isOwner && ' · Sunucu Sahibi'}
              </p>
              {/* Member roles */}
              {m.roles.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {m.roles.map((role) => (
                    <span
                      key={role.id}
                      className="inline-flex items-center gap-1 rounded-full bg-surface-800 px-2 py-0.5 text-[10px] text-zinc-300"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ background: getRoleColor(role) }} />
                      {role.name}
                      {!m.isOwner && (
                        <button
                          onClick={() => removeRoleMutation.mutate({ userId: m.userId, roleId: role.id })}
                          className="ml-0.5 text-zinc-500 hover:text-red-400"
                        >
                          <X size={10} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {!m.isOwner && (
              <div className="hidden group-hover:flex items-center gap-1">
                {/* Role assign dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setRoleDropdownFor(roleDropdownFor === m.userId ? null : m.userId)}
                    className="rounded-full p-1.5 text-zinc-500 hover:bg-brand-500/20 hover:text-brand-400 transition-colors"
                    title="Rol Ata"
                  >
                    <Tag size={15} />
                  </button>
                  {roleDropdownFor === m.userId && customRoles.length > 0 && (
                    <div className="absolute right-0 top-full mt-1 z-20 w-48 rounded-xl bg-surface-800 border border-surface-700 shadow-xl py-1">
                      {customRoles.map((role) => {
                        const has = memberHasRole(m, role.id);
                        return (
                          <button
                            key={role.id}
                            onClick={() => {
                              if (has) {
                                removeRoleMutation.mutate({ userId: m.userId, roleId: role.id });
                              } else {
                                assignRoleMutation.mutate({ userId: m.userId, roleId: role.id });
                              }
                            }}
                            className={cn(
                              'flex items-center gap-2 w-full px-3 py-1.5 text-sm text-left transition-colors',
                              has ? 'text-white bg-brand-500/10' : 'text-zinc-400 hover:bg-surface-700 hover:text-zinc-200',
                            )}
                          >
                            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: getRoleColor(role) }} />
                            <span className="truncate flex-1">{role.name}</span>
                            {has && <Check size={13} className="text-brand-400" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => confirmKick(m)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-yellow-500/20 hover:text-yellow-400 transition-colors"
                  title="At"
                >
                  <UserX size={15} />
                </button>
                <button
                  onClick={() => confirmBan(m)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                  title="Yasakla"
                >
                  <ShieldAlert size={15} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
