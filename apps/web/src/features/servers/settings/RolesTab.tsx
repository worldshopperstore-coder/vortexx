'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Pencil, Check, X, ChevronDown, ChevronRight } from 'lucide-react';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';

// ── Permission definitions ────────────────────────────────
const PERMISSION_FLAGS: Record<string, bigint> = {
  CREATE_INVITES: BigInt(1),
  KICK_MEMBERS: BigInt(2),
  BAN_MEMBERS: BigInt(4),
  ADMINISTRATOR: BigInt(8),
  MANAGE_CHANNELS: BigInt(16),
  MANAGE_SERVER: BigInt(32),
  ADD_REACTIONS: BigInt(64),
  VIEW_CHANNEL: BigInt(1024),
  SEND_MESSAGES: BigInt(2048),
  MANAGE_MESSAGES: BigInt(8192),
  EMBED_LINKS: BigInt(16384),
  ATTACH_FILES: BigInt(32768),
  READ_MESSAGE_HISTORY: BigInt(65536),
  MENTION_EVERYONE: BigInt(131072),
  PIN_MESSAGES: BigInt(524288),
  CONNECT: BigInt(1048576),
  SPEAK: BigInt(2097152),
  MUTE_MEMBERS: BigInt(4194304),
  DEAFEN_MEMBERS: BigInt(8388608),
  MOVE_MEMBERS: BigInt(16777216),
  CHANGE_NICKNAME: BigInt(67108864),
  MANAGE_NICKNAMES: BigInt(134217728),
  MANAGE_ROLES: BigInt(268435456),
};

const PERM_CATEGORIES: { label: string; permissions: { key: string; label: string; description: string }[] }[] = [
  {
    label: 'Genel Sunucu',
    permissions: [
      { key: 'ADMINISTRATOR', label: 'Yönetici', description: 'Tüm izinlere sahip olur' },
      { key: 'MANAGE_SERVER', label: 'Sunucuyu Yönet', description: 'Sunucu ayarlarını değiştirebilir' },
      { key: 'MANAGE_CHANNELS', label: 'Kanalları Yönet', description: 'Kanal oluşturabilir, düzenleyebilir, silebilir' },
      { key: 'MANAGE_ROLES', label: 'Rolleri Yönet', description: 'Rol oluşturabilir ve düzenleyebilir' },
      { key: 'CREATE_INVITES', label: 'Davet Oluştur', description: 'Sunucu davet bağlantısı oluşturabilir' },
      { key: 'CHANGE_NICKNAME', label: 'Takma Ad Değiştir', description: 'Kendi takma adını değiştirebilir' },
      { key: 'MANAGE_NICKNAMES', label: 'Takma Adları Yönet', description: 'Diğer üyelerin takma adlarını değiştirebilir' },
    ],
  },
  {
    label: 'Üye Yönetimi',
    permissions: [
      { key: 'KICK_MEMBERS', label: 'Üyeleri At', description: 'Sunucudan üyeleri atabilir' },
      { key: 'BAN_MEMBERS', label: 'Üyeleri Yasakla', description: 'Sunucudan üyeleri yasaklayabilir' },
    ],
  },
  {
    label: 'Metin Kanalları',
    permissions: [
      { key: 'VIEW_CHANNEL', label: 'Kanalları Görüntüle', description: 'Metin ve ses kanallarını görebilir' },
      { key: 'SEND_MESSAGES', label: 'Mesaj Gönder', description: 'Metin kanallarına mesaj gönderebilir' },
      { key: 'READ_MESSAGE_HISTORY', label: 'Mesaj Geçmişini Oku', description: 'Eski mesajları okuyabilir' },
      { key: 'MANAGE_MESSAGES', label: 'Mesajları Yönet', description: 'Başkalarının mesajlarını silebilir' },
      { key: 'PIN_MESSAGES', label: 'Mesajları Sabitle', description: 'Kanaldaki mesajları sabitleyebilir' },
      { key: 'EMBED_LINKS', label: 'Bağlantı Gömme', description: 'Gönderilen bağlantılar önizleme gösterir' },
      { key: 'ATTACH_FILES', label: 'Dosya Ekle', description: 'Dosya ve medya yükleyebilir' },
      { key: 'MENTION_EVERYONE', label: '@everyone Etiketle', description: '@everyone ve @here kullanabilir' },
      { key: 'ADD_REACTIONS', label: 'Tepki Ekle', description: 'Mesajlara emoji tepkisi ekleyebilir' },
    ],
  },
  {
    label: 'Ses Kanalları',
    permissions: [
      { key: 'CONNECT', label: 'Bağlan', description: 'Ses kanallarına katılabilir' },
      { key: 'SPEAK', label: 'Konuş', description: 'Ses kanallarında konuşabilir' },
      { key: 'MUTE_MEMBERS', label: 'Üyeleri Sessize Al', description: 'Diğer üyelerin sesini kapatabilir' },
      { key: 'DEAFEN_MEMBERS', label: 'Üyeleri Sağırlaştır', description: 'Diğer üyelerin sesini tamamen kapatabilir' },
      { key: 'MOVE_MEMBERS', label: 'Üyeleri Taşı', description: 'Üyeleri ses kanalları arasında taşıyabilir' },
    ],
  },
];

interface Role {
  id: string;
  name: string;
  color: string | number | null;
  position: number;
  permissions: string;
  hoist: boolean;
  mentionable: boolean;
  isDefault: boolean;
}

const COLORS = ['#e15f41', '#f39c12', '#2ecc71', '#3498db', '#9b59b6', '#e91e63', '#ffffff'];

interface RolesTabProps {
  serverId: string;
}

export function RolesTab({ serverId }: RolesTabProps) {
  const qc = useQueryClient();
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editHoist, setEditHoist] = useState(false);
  const [editMentionable, setEditMentionable] = useState(false);
  const [editPermissions, setEditPermissions] = useState<bigint>(BigInt(0));
  const [newName, setNewName] = useState('');
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(PERM_CATEGORIES.map((c) => c.label)));

  const { data: roles = [] } = useQuery<Role[]>({
    queryKey: ['roles', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/roles`);
      return data as Role[];
    },
  });

  const selectedRole = useMemo(() => roles.find((r) => r.id === selectedRoleId) ?? null, [roles, selectedRoleId]);

  const createMutation = useMutation({
    mutationFn: () => api.post(`/servers/${serverId}/roles`, { name: newName }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['roles', serverId] }); setNewName(''); },
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      api.patch(`/servers/${serverId}/roles/${selectedRoleId}`, {
        name: editName,
        color: editColor ? parseInt(editColor.replace('#', ''), 16) : 0,
        hoist: editHoist,
        mentionable: editMentionable,
        permissions: editPermissions.toString(),
      }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['roles', serverId] }); },
  });

  const deleteMutation = useMutation({
    mutationFn: (roleId: string) => api.delete(`/servers/${serverId}/roles/${roleId}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['roles', serverId] }); setSelectedRoleId(null); },
  });

  const selectRole = (role: Role) => {
    setSelectedRoleId(role.id);
    setEditName(role.name);
    const c = typeof role.color === 'number' ? (role.color ? `#${role.color.toString(16).padStart(6, '0')}` : '') : (role.color ?? '');
    setEditColor(c);
    setEditHoist(role.hoist);
    setEditMentionable(role.mentionable);
    setEditPermissions(BigInt(role.permissions || '0'));
  };

  const togglePermission = (flag: bigint) => {
    setEditPermissions((prev) => (prev & flag) !== BigInt(0) ? prev & ~flag : prev | flag);
  };

  const hasPerm = (flag: bigint) => (editPermissions & flag) !== BigInt(0);
  const isAdmin = hasPerm(PERMISSION_FLAGS.ADMINISTRATOR);

  const toggleCategory = (label: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label); else next.add(label);
      return next;
    });
  };

  const getRoleColorStr = (role: Role) => {
    if (!role.color) return '#99aab5';
    if (typeof role.color === 'number') return role.color ? `#${role.color.toString(16).padStart(6, '0')}` : '#99aab5';
    return role.color;
  };

  return (
    <div className="flex gap-6 h-full min-h-0">
      {/* Role list panel */}
      <div className="w-[200px] shrink-0 flex flex-col">
        <h2 className="mb-3 text-lg font-semibold text-white">Roller</h2>

        {/* Create role */}
        <div className="mb-4 flex gap-1.5">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Yeni rol…"
            className="vortex-input flex-1 text-xs py-1.5"
            onKeyDown={(e) => { if (e.key === 'Enter' && newName.trim()) createMutation.mutate(); }}
          />
          <button
            onClick={() => newName.trim() && createMutation.mutate()}
            disabled={createMutation.isPending}
            className="btn btn-primary px-2 py-1.5"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="flex flex-col gap-0.5 overflow-y-auto">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => selectRole(role)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                selectedRoleId === role.id ? 'bg-surface-700 text-white' : 'text-zinc-400 hover:bg-surface-700/60 hover:text-zinc-200',
              )}
            >
              <div className="h-3 w-3 rounded-full shrink-0" style={{ background: getRoleColorStr(role) }} />
              <span className="truncate flex-1">{role.name}</span>
              {role.isDefault && <span className="text-[10px] text-zinc-500">@</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Role details panel */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {!selectedRole ? (
          <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
            Düzenlemek için bir rol seçin
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">{selectedRole.name}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => updateMutation.mutate()}
                  disabled={updateMutation.isPending}
                  className="btn btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
                >
                  <Check size={13} /> Kaydet
                </button>
                {!selectedRole.isDefault && (
                  <button
                    onClick={() => { if (window.confirm(`"${selectedRole.name}" rolünü silmek istiyor musunuz?`)) deleteMutation.mutate(selectedRole.id); }}
                    className="btn text-xs px-3 py-1.5 flex items-center gap-1 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 size={13} /> Sil
                  </button>
                )}
              </div>
            </div>

            {/* Basic settings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Rol Adı</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="vortex-input w-full"
                  disabled={selectedRole.isDefault}
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Renk</label>
                <div className="flex gap-1.5 items-center">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setEditColor(c)}
                      className={cn(
                        'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                        editColor === c ? 'border-white' : 'border-transparent',
                      )}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Toggles */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editHoist}
                  onChange={(e) => setEditHoist(e.target.checked)}
                  className="accent-brand-500 h-4 w-4"
                />
                Üye listesinde ayrı göster
              </label>
              <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editMentionable}
                  onChange={(e) => setEditMentionable(e.target.checked)}
                  className="accent-brand-500 h-4 w-4"
                />
                Etiketlenebilir
              </label>
            </div>

            {/* Permissions grid */}
            <div>
              <h4 className="text-sm font-semibold text-zinc-300 mb-3">İzinler</h4>
              {isAdmin && (
                <div className="mb-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 px-3 py-2 text-xs text-yellow-300">
                  Yönetici izni aktif — bu rol tüm izinlere otomatik olarak sahip olur.
                </div>
              )}
              <div className="space-y-2">
                {PERM_CATEGORIES.map((cat) => (
                  <div key={cat.label} className="rounded-xl bg-surface-800 overflow-hidden">
                    <button
                      onClick={() => toggleCategory(cat.label)}
                      className="flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider hover:bg-surface-700/60 transition-colors"
                    >
                      {expandedCats.has(cat.label) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      {cat.label}
                    </button>
                    {expandedCats.has(cat.label) && (
                      <div className="px-3 pb-2 space-y-1">
                        {cat.permissions.map((perm) => {
                          const flag = PERMISSION_FLAGS[perm.key];
                          const checked = isAdmin || hasPerm(flag);
                          return (
                            <label
                              key={perm.key}
                              className={cn(
                                'flex items-center gap-3 rounded-lg px-2.5 py-2 cursor-pointer transition-colors',
                                isAdmin && perm.key !== 'ADMINISTRATOR' ? 'opacity-50' : 'hover:bg-surface-700/60',
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePermission(flag)}
                                disabled={isAdmin && perm.key !== 'ADMINISTRATOR'}
                                className="accent-brand-500 h-4 w-4 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-sm text-white">{perm.label}</p>
                                <p className="text-xs text-zinc-500">{perm.description}</p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
