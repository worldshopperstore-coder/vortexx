'use client';

import { useState, useEffect, useCallback } from 'react';
import { Package, Plus, Pencil, Trash2, Search, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import toast from 'react-hot-toast';

interface CosmeticItem {
  id: string;
  key: string;
  name: string;
  description: string | null;
  type: string;
  rarity: string;
  requiredTier: string;
  previewUrl: string | null;
  price: number;
  isLimited: boolean;
  availableUntil: string | null;
  createdAt: string;
}

interface CosmeticStats {
  totalItems: number;
  totalEntitlements: number;
  purchaseCount: number;
  subscriptionCount: number;
}

const TYPES = ['ALL', 'AVATAR_FRAME', 'NAME_EFFECT', 'TAG_STYLE', 'PROFILE_THEME', 'BADGE', 'BANNER'];
const RARITIES = ['ALL', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'];
const TIERS = ['NONE', 'VORTEX_PLUS', 'VORTEX_ULTRA'];

const rarityColors: Record<string, string> = {
  COMMON: 'bg-zinc-500/20 text-zinc-400',
  UNCOMMON: 'bg-green-500/20 text-green-400',
  RARE: 'bg-blue-500/20 text-blue-400',
  EPIC: 'bg-purple-500/20 text-purple-400',
  LEGENDARY: 'bg-amber-500/20 text-amber-400',
};

export function AdminCosmeticManagement() {
  const [items, setItems] = useState<CosmeticItem[]>([]);
  const [stats, setStats] = useState<CosmeticStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [rarityFilter, setRarityFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<CosmeticItem | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (typeFilter !== 'ALL') params.set('type', typeFilter);
      if (rarityFilter !== 'ALL') params.set('rarity', rarityFilter);

      const { data } = await api.get(`/admin/cosmetics?${params}`);
      const result = data as any;
      setItems(result.data);
      setTotalPages(result.totalPages);
    } catch {
      toast.error('Kozmetikler yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, rarityFilter]);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/cosmetics/stats');
      setStats(data as CosmeticStats);
    } catch {}
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);
  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleDelete = async (id: string) => {
    if (!confirm('Bu kozmetik silinsin mi?')) return;
    try {
      await api.delete(`/admin/cosmetics/${id}`);
      toast.success('Silindi');
      fetchItems();
      fetchStats();
    } catch {
      toast.error('Silinemedi');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Toplam Kozmetik', value: stats.totalItems, color: 'text-brand-400' },
            { label: 'Toplam Sahiplik', value: stats.totalEntitlements, color: 'text-green-400' },
            { label: 'Satın Alınan', value: stats.purchaseCount, color: 'text-amber-400' },
            { label: 'Abonelikten', value: stats.subscriptionCount, color: 'text-purple-400' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-surface-600 bg-surface-800 p-4">
              <p className="text-xs text-zinc-500">{s.label}</p>
              <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Kozmetik ara..."
            className="w-full rounded-lg bg-surface-800 border border-surface-600 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          className="rounded-lg bg-surface-800 border border-surface-600 px-3 py-2 text-sm text-white"
        >
          {TYPES.map((t) => <option key={t} value={t}>{t === 'ALL' ? 'Tüm Tipler' : t}</option>)}
        </select>
        <select
          value={rarityFilter}
          onChange={(e) => { setRarityFilter(e.target.value); setPage(1); }}
          className="rounded-lg bg-surface-800 border border-surface-600 px-3 py-2 text-sm text-white"
        >
          {RARITIES.map((r) => <option key={r} value={r}>{r === 'ALL' ? 'Tüm Nadirlik' : r}</option>)}
        </select>
        <button
          onClick={() => { setEditingItem(null); setShowForm(true); }}
          className="btn btn-primary flex items-center gap-1.5 text-sm"
        >
          <Plus size={16} />
          Yeni Kozmetik
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-surface-600">
          <table className="w-full text-sm">
            <thead className="bg-surface-800">
              <tr className="text-left text-xs text-zinc-500 uppercase">
                <th className="px-4 py-3">İsim</th>
                <th className="px-4 py-3">Key</th>
                <th className="px-4 py-3">Tip</th>
                <th className="px-4 py-3">Nadirlik</th>
                <th className="px-4 py-3">Fiyat</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700">
              {items.map((item) => (
                <tr key={item.id} className="bg-surface-900 hover:bg-surface-800 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Package size={14} className="text-zinc-500" />
                      <span className="font-medium text-white">{item.name}</span>
                      {item.isLimited && (
                        <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">LIMITED</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 font-mono text-xs">{item.key}</td>
                  <td className="px-4 py-3 text-zinc-400">{item.type}</td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded', rarityColors[item.rarity])}>
                      {item.rarity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">
                    {item.price === 0 ? 'Abonelik' : `$${(item.price / 100).toFixed(2)}`}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{item.requiredTier}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setEditingItem(item); setShowForm(true); }}
                        className="p-1.5 rounded hover:bg-surface-700 text-zinc-400 hover:text-white transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded hover:bg-red-500/10 text-zinc-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">Kozmetik bulunamadı</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn(
                'px-3 py-1 rounded text-sm',
                p === page ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:bg-surface-700',
              )}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {showForm && (
        <CosmeticFormModal
          item={editingItem}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); fetchItems(); fetchStats(); }}
        />
      )}
    </div>
  );
}

// ── Form Modal ───────────────────────────────────────────

function CosmeticFormModal({
  item,
  onClose,
  onSaved,
}: {
  item: CosmeticItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!item;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    key: item?.key ?? '',
    name: item?.name ?? '',
    description: item?.description ?? '',
    type: item?.type ?? 'AVATAR_FRAME',
    rarity: item?.rarity ?? 'COMMON',
    requiredTier: item?.requiredTier ?? 'NONE',
    previewUrl: item?.previewUrl ?? '',
    price: item?.price ?? 0,
    isLimited: item?.isLimited ?? false,
    availableUntil: item?.availableUntil ? item.availableUntil.split('T')[0] : '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        description: form.description || undefined,
        previewUrl: form.previewUrl || undefined,
        availableUntil: form.availableUntil || undefined,
      };

      if (isEdit) {
        await api.patch(`/admin/cosmetics/${item!.id}`, payload);
        toast.success('Güncellendi');
      } else {
        await api.post('/admin/cosmetics', payload);
        toast.success('Oluşturuldu');
      }
      onSaved();
    } catch {
      toast.error('İşlem başarısız');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative z-10 w-[480px] max-w-[90vw] rounded-2xl bg-surface-800 border border-surface-600 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">{isEdit ? 'Kozmetik Düzenle' : 'Yeni Kozmetik'}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-surface-700 text-zinc-400">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500">Key</label>
              <input
                type="text"
                value={form.key}
                onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
                required
                disabled={isEdit}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white disabled:opacity-50"
                placeholder="animated-avatar"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">İsim</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500">Açıklama</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white resize-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-500">Tip</label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              >
                {TYPES.filter((t) => t !== 'ALL').map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Nadirlik</label>
              <select
                value={form.rarity}
                onChange={(e) => setForm((f) => ({ ...f, rarity: e.target.value }))}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              >
                {RARITIES.filter((r) => r !== 'ALL').map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Gereken Tier</label>
              <select
                value={form.requiredTier}
                onChange={(e) => setForm((f) => ({ ...f, requiredTier: e.target.value }))}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              >
                {TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500">Fiyat (cent)</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: parseInt(e.target.value) || 0 }))}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Preview URL</label>
              <input
                type="text"
                value={form.previewUrl}
                onChange={(e) => setForm((f) => ({ ...f, previewUrl: e.target.value }))}
                className="w-full rounded-lg bg-surface-900 border border-surface-600 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={form.isLimited}
                onChange={(e) => setForm((f) => ({ ...f, isLimited: e.target.checked }))}
                className="rounded"
              />
              Sınırlı Sürüm
            </label>
            {form.isLimited && (
              <input
                type="date"
                value={form.availableUntil}
                onChange={(e) => setForm((f) => ({ ...f, availableUntil: e.target.value }))}
                className="rounded-lg bg-surface-900 border border-surface-600 px-3 py-1.5 text-sm text-white"
              />
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost text-sm px-4 py-2">
              İptal
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary text-sm px-4 py-2">
              {saving ? 'Kaydediliyor...' : isEdit ? 'Güncelle' : 'Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
