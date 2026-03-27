'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { adminService } from '@/services/admin.service';
import {
  Shield, ToggleLeft, ToggleRight, Plus, Pencil, Trash2,
  Search, AlertTriangle, Wrench, X,
} from 'lucide-react';

interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isEnabled: boolean;
  category: string;
  updatedAt: string;
  updatedBy: { id: string; username: string; tag: string } | null;
}

interface MaintenanceInfo {
  isEnabled: boolean;
  description: string | null;
}

const CATEGORIES = ['GENERAL', 'CHAT', 'VOICE', 'PREMIUM', 'MODERATION', 'EXPERIMENT'];

export default function AdminFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceInfo>({ isEnabled: false, description: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [editFlag, setEditFlag] = useState<FeatureFlag | null>(null);
  const [formData, setFormData] = useState({ key: '', name: '', description: '', category: 'GENERAL', isEnabled: false });
  const [saving, setSaving] = useState(false);

  const [maintenanceMsg, setMaintenanceMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const params: any = {};
      if (categoryFilter) params.category = categoryFilter;
      if (search) params.search = search;

      const [f, m] = await Promise.all([
        adminService.getFeatureFlags(params),
        adminService.getMaintenanceMode().catch(() => ({ isEnabled: false, description: null })),
      ]);
      setFlags(Array.isArray(f) ? f : []);
      if (m) {
        setMaintenance({ isEnabled: !!m.isEnabled, description: m.description ?? null });
        setMaintenanceMsg(m.description ?? '');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, search]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (flag: FeatureFlag) => {
    try {
      await adminService.toggleFeatureFlag(flag.key, !flag.isEnabled);
      setFlags(prev => prev.map(f => f.key === flag.key ? { ...f, isEnabled: !f.isEnabled } : f));
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Toggle başarısız');
    }
  };

  const handleDelete = async (key: string) => {
    if (!confirm('Bu flag silinecek. Emin misiniz?')) return;
    try {
      await adminService.deleteFeatureFlag(key);
      setFlags(prev => prev.filter(f => f.key !== key));
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Silme başarısız');
    }
  };

  const openCreate = () => {
    setEditFlag(null);
    setFormData({ key: '', name: '', description: '', category: 'GENERAL', isEnabled: false });
    setShowCreate(true);
  };

  const openEdit = (flag: FeatureFlag) => {
    setEditFlag(flag);
    setFormData({
      key: flag.key,
      name: flag.name,
      description: flag.description ?? '',
      category: flag.category,
      isEnabled: flag.isEnabled,
    });
    setShowCreate(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editFlag) {
        await adminService.updateFeatureFlag(editFlag.key, {
          name: formData.name,
          description: formData.description || undefined,
          category: formData.category,
        });
      } else {
        await adminService.createFeatureFlag({
          key: formData.key,
          name: formData.name,
          description: formData.description || undefined,
          category: formData.category,
          isEnabled: formData.isEnabled,
        });
      }
      setShowCreate(false);
      load();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Kayıt başarısız');
    } finally {
      setSaving(false);
    }
  };

  const handleMaintenanceToggle = async () => {
    try {
      const newState = !maintenance.isEnabled;
      await adminService.setMaintenanceMode(newState, maintenanceMsg || undefined);
      setMaintenance({ isEnabled: newState, description: maintenanceMsg || null });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Bakım modu değiştirilemedi');
    }
  };

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Özellik Yönetimi</h1>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 h-16 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ToggleRight className="w-6 h-6 text-indigo-400" />
          Özellik Yönetimi & Bakım Modu
        </h1>
        <Link href="/admin" className="text-sm text-zinc-400 hover:text-white transition-colors">
          ← Dashboard
        </Link>
      </div>

      {/* Maintenance Mode Card */}
      <div className={`border rounded-xl p-5 ${maintenance.isEnabled ? 'bg-orange-500/10 border-orange-500/40' : 'bg-zinc-800/60 border-zinc-700/50'}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className={`w-5 h-5 ${maintenance.isEnabled ? 'text-orange-400' : 'text-zinc-500'}`} />
            <div>
              <h2 className="text-lg font-semibold text-white">Bakım Modu</h2>
              <p className="text-sm text-zinc-400">
                {maintenance.isEnabled ? 'Sistem bakımda — kullanıcılar erişemiyor' : 'Sistem aktif'}
              </p>
            </div>
          </div>
          <button
            onClick={handleMaintenanceToggle}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              maintenance.isEnabled
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            }`}
          >
            {maintenance.isEnabled ? 'Bakımı Kapat' : 'Bakıma Al'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={maintenanceMsg}
            onChange={e => setMaintenanceMsg(e.target.value)}
            placeholder="Bakım mesajı (isteğe bağlı)"
            className="flex-1 bg-zinc-900/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Flag ara..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2 bg-zinc-800/60 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="bg-zinc-800/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Tüm Kategoriler</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Yeni Flag
        </button>
      </div>

      {/* Flags Table */}
      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-700/50 text-zinc-400">
              <th className="text-left px-4 py-3 font-medium">Durum</th>
              <th className="text-left px-4 py-3 font-medium">Key</th>
              <th className="text-left px-4 py-3 font-medium">Ad</th>
              <th className="text-left px-4 py-3 font-medium">Kategori</th>
              <th className="text-left px-4 py-3 font-medium">Son Güncelleme</th>
              <th className="text-left px-4 py-3 font-medium">Güncelleyen</th>
              <th className="text-right px-4 py-3 font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {flags.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  Henüz flag bulunmuyor
                </td>
              </tr>
            ) : (
              flags.map(flag => (
                <tr key={flag.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/20 transition-colors">
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggle(flag)} title={flag.isEnabled ? 'Kapat' : 'Aç'}>
                      {flag.isEnabled
                        ? <ToggleRight className="w-6 h-6 text-green-400" />
                        : <ToggleLeft className="w-6 h-6 text-zinc-500" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-300">{flag.key}</td>
                  <td className="px-4 py-3">
                    <div className="text-white">{flag.name}</div>
                    {flag.description && (
                      <div className="text-xs text-zinc-500 mt-0.5">{flag.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-zinc-700 text-zinc-300">
                      {flag.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{formatDate(flag.updatedAt)}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {flag.updatedBy ? `${flag.updatedBy.username}#${flag.updatedBy.tag}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(flag)}
                        className="p-1.5 rounded-lg hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                        title="Düzenle"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(flag.key)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {editFlag ? 'Flag Düzenle' : 'Yeni Feature Flag'}
              </h3>
              <button onClick={() => setShowCreate(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Key</label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={e => setFormData(prev => ({ ...prev, key: e.target.value }))}
                  disabled={!!editFlag}
                  placeholder="ornek_flag_key"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Ad</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Örnek Özellik"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Açıklama</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Bu flag ne işe yarar?"
                  rows={2}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Kategori</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {!editFlag && (
                <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isEnabled}
                    onChange={e => setFormData(prev => ({ ...prev, isEnabled: e.target.checked }))}
                    className="rounded border-zinc-600"
                  />
                  Hemen aktif et
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-sm rounded-lg bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !formData.key || !formData.name}
                className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Kaydediliyor...' : editFlag ? 'Güncelle' : 'Oluştur'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
