'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Hash, Volume2, Trash2, Edit2, Save, X, ChevronDown, FolderPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { serverService } from '@/services/server.service';

interface Channel {
  id: string;
  name: string;
  type: string;
  topic: string | null;
  isNsfw: boolean;
  slowMode: number;
  position: number;
  categoryId: string | null;
  category: { id: string; name: string } | null;
}

interface Category {
  id: string;
  name: string;
  position: number;
}

interface ChannelsTabProps {
  serverId: string;
  channels: Channel[];
  categories: Category[];
}

export function ChannelsTab({ serverId, channels, categories }: ChannelsTabProps) {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [showCategoryCreate, setShowCategoryCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('TEXT');
  const [newCategoryId, setNewCategoryId] = useState<string>('');
  const [newTopic, setNewTopic] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editName, setEditName] = useState('');
  const [editTopic, setEditTopic] = useState('');

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['server', serverId] });

  const { mutate: createChannel, isPending: isCreating } = useMutation({
    mutationFn: () => serverService.createChannel(serverId, {
      name: newName.trim(),
      type: newType,
      categoryId: newCategoryId || undefined,
      topic: newTopic.trim() || undefined,
    }),
    onSuccess: () => { invalidate(); setShowCreate(false); setNewName(''); setNewTopic(''); },
  });

  const { mutate: updateChannel } = useMutation({
    mutationFn: (channelId: string) => serverService.updateChannel(serverId, channelId, {
      name: editName.trim() || undefined,
      topic: editTopic,
    }),
    onSuccess: () => { invalidate(); setEditingId(null); },
  });

  const { mutate: deleteChannel } = useMutation({
    mutationFn: (channelId: string) => serverService.deleteChannel(serverId, channelId),
    onSuccess: invalidate,
  });

  const { mutate: createCategory, isPending: isCreatingCat } = useMutation({
    mutationFn: () => serverService.createCategory(serverId, { name: newCategoryName.trim() }),
    onSuccess: () => { invalidate(); setShowCategoryCreate(false); setNewCategoryName(''); },
  });

  const { mutate: deleteCategory } = useMutation({
    mutationFn: (catId: string) => serverService.deleteCategory(serverId, catId),
    onSuccess: invalidate,
  });

  const startEdit = (ch: Channel) => {
    setEditingId(ch.id);
    setEditName(ch.name);
    setEditTopic(ch.topic ?? '');
  };

  // Group channels by category
  const grouped = new Map<string | null, Channel[]>();
  grouped.set(null, []);
  for (const cat of categories) grouped.set(cat.id, []);
  for (const ch of channels) {
    const arr = grouped.get(ch.categoryId) ?? grouped.get(null)!;
    arr.push(ch);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-300">Kanallar</h3>
        <div className="flex gap-2">
          <button onClick={() => setShowCategoryCreate(true)} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white">
            <FolderPlus size={14} /> Kategori
          </button>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300">
            <Plus size={14} /> Kanal
          </button>
        </div>
      </div>

      {/* Create Category */}
      {showCategoryCreate && (
        <div className="flex items-center gap-2 rounded-lg bg-surface-700 p-2">
          <input
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Kategori adı"
            className="vortex-input flex-1 text-sm"
            maxLength={100}
          />
          <button onClick={() => createCategory()} disabled={!newCategoryName.trim() || isCreatingCat} className="btn btn-primary btn-sm">
            Oluştur
          </button>
          <button onClick={() => setShowCategoryCreate(false)} className="p-1 text-zinc-400 hover:text-white"><X size={14} /></button>
        </div>
      )}

      {/* Create Channel */}
      {showCreate && (
        <div className="space-y-2 rounded-lg bg-surface-700 p-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Kanal adı"
            className="vortex-input w-full text-sm"
            maxLength={100}
          />
          <div className="flex gap-2">
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="vortex-input flex-1 text-sm"
            >
              <option value="TEXT">Metin</option>
              <option value="VOICE">Ses</option>
              <option value="ANNOUNCEMENT">Duyuru</option>
            </select>
            <select
              value={newCategoryId}
              onChange={(e) => setNewCategoryId(e.target.value)}
              className="vortex-input flex-1 text-sm"
            >
              <option value="">Kategorisiz</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <input
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder="Konu (isteğe bağlı)"
            className="vortex-input w-full text-sm"
            maxLength={1024}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowCreate(false)} className="btn btn-ghost btn-sm">İptal</button>
            <button onClick={() => createChannel()} disabled={!newName.trim() || isCreating} className="btn btn-primary btn-sm">
              Oluştur
            </button>
          </div>
        </div>
      )}

      {/* Channel List grouped by category */}
      {Array.from(grouped.entries()).map(([catId, chs]) => {
        const cat = categories.find((c) => c.id === catId);
        if (chs.length === 0 && !catId) return null;
        return (
          <div key={catId ?? 'uncategorized'} className="space-y-1">
            {catId && cat && (
              <div className="flex items-center justify-between px-1 py-1">
                <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <ChevronDown size={12} />
                  {cat.name}
                </div>
                <button
                  onClick={() => { if (confirm(`"${cat.name}" kategorisini silmek istediğinize emin misiniz?`)) deleteCategory(cat.id); }}
                  className="text-zinc-600 hover:text-red-400"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
            {!catId && chs.length > 0 && (
              <p className="px-1 text-xs font-semibold uppercase tracking-wider text-zinc-600">Kategorisiz</p>
            )}
            {chs.map((ch) => (
              <div key={ch.id} className="flex items-center gap-2 rounded-md bg-surface-700/50 px-3 py-2 hover:bg-surface-700">
                {ch.type === 'VOICE' ? <Volume2 size={14} className="text-zinc-500 shrink-0" /> : <Hash size={14} className="text-zinc-500 shrink-0" />}

                {editingId === ch.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} className="vortex-input flex-1 text-sm" maxLength={100} />
                    <button onClick={() => updateChannel(ch.id)} className="text-green-400 hover:text-green-300"><Save size={14} /></button>
                    <button onClick={() => setEditingId(null)} className="text-zinc-400 hover:text-white"><X size={14} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-zinc-200 truncate block">{ch.name}</span>
                      {ch.topic && <span className="text-xs text-zinc-500 truncate block">{ch.topic}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      {ch.isNsfw && <span className="text-[10px] text-red-400 font-bold">NSFW</span>}
                      {ch.slowMode > 0 && <span className="text-[10px] text-yellow-400">{ch.slowMode}s</span>}
                      <button onClick={() => startEdit(ch)} className="text-zinc-500 hover:text-white"><Edit2 size={13} /></button>
                      <button
                        onClick={() => { if (confirm(`"${ch.name}" kanalını silmek istediğinize emin misiniz?`)) deleteChannel(ch.id); }}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        );
      })}

      {channels.length === 0 && (
        <p className="text-center text-sm text-zinc-500 py-4">Henüz kanal yok</p>
      )}
    </div>
  );
}
