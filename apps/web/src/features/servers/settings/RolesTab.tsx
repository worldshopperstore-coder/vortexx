'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';

interface Role {
  id: string;
  name: string;
  color: string | null;
  position: number;
  permissions: bigint | string;
}

const COLORS = ['#e15f41', '#f39c12', '#2ecc71', '#3498db', '#9b59b6', '#e91e63', '#ffffff'];

interface RolesTabProps {
  serverId: string;
}

export function RolesTab({ serverId }: RolesTabProps) {
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [newName, setNewName] = useState('');

  const { data: roles = [] } = useQuery<Role[]>({
    queryKey: ['roles', serverId],
    queryFn: async () => {
      const { data } = await api.get(`/servers/${serverId}/roles`);
      return data.data as Role[];
    },
  });

  const createMutation = useMutation({
    mutationFn: () => api.post(`/servers/${serverId}/roles`, { name: newName }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['roles', serverId] }); setNewName(''); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      api.patch(`/servers/${serverId}/roles/${id}`, { name: editName, color: editColor || null }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['roles', serverId] }); setEditingId(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (roleId: string) => api.delete(`/servers/${serverId}/roles/${roleId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles', serverId] }),
  });

  const startEdit = (role: Role) => {
    setEditingId(role.id);
    setEditName(role.name);
    setEditColor(role.color ?? '');
  };

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold text-white">Roller</h2>

      {/* Create role */}
      <div className="mb-6 flex gap-2 max-w-sm">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Yeni rol adı…"
          className="vortex-input flex-1"
          onKeyDown={(e) => { if (e.key === 'Enter' && newName.trim()) createMutation.mutate(); }}
        />
        <button
          onClick={() => newName.trim() && createMutation.mutate()}
          disabled={createMutation.isPending}
          className="btn btn-primary flex items-center gap-1"
        >
          <Plus size={15} />
          Oluştur
        </button>
      </div>

      <div className="flex flex-col gap-2 max-w-sm">
        {roles.map((role) => (
          <div key={role.id} className="flex items-center gap-3 rounded-xl bg-surface-800 px-3 py-2.5">
            {editingId === role.id ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="vortex-input flex-1 py-1 text-sm"
                />
                <div className="flex gap-1">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setEditColor(c)}
                      className={cn(
                        'h-5 w-5 rounded-full border-2 transition-transform hover:scale-110',
                        editColor === c ? 'border-white' : 'border-transparent',
                      )}
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <button onClick={() => updateMutation.mutate({ id: role.id })} className="text-green-400 hover:text-green-300">
                  <Check size={16} />
                </button>
                <button onClick={() => setEditingId(null)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={16} />
                </button>
              </>
            ) : (
              <>
                <div
                  className="h-3 w-3 rounded-full flex-shrink-0"
                  style={{ background: role.color ?? '#99aab5' }}
                />
                <span className="flex-1 text-sm text-white">{role.name}</span>
                <button onClick={() => startEdit(role)} className="text-zinc-500 hover:text-zinc-300 p-1">
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => deleteMutation.mutate(role.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
