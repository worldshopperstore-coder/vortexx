'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  Shield, AlertTriangle, Globe, Ban, Eye, Plus, Trash2,
  ChevronLeft, ChevronRight, CheckCircle, XCircle,
  Clock, UserPlus, Search, X,
} from 'lucide-react';

type Stats = {
  open: number; investigating: number; resolved: number; dismissed: number;
  critical: number; high: number; unassigned: number;
  ipBlocked: number; ipMonitored: number;
};

type Incident = {
  id: string; type: string; status: string; severity: string;
  title: string; description?: string;
  relatedUserIds: string; relatedIPs: string;
  assignedTo?: { id: string; username: string; tag: string };
  resolvedBy?: { id: string; username: string; tag: string };
  resolvedNotes?: string; resolvedAt?: string;
  createdAt: string; updatedAt: string;
};

type IPRule = {
  id: string; ipAddress: string; action: string; reason?: string;
  addedBy?: { id: string; username: string; tag: string };
  expiresAt?: string; createdAt: string;
};

const TYPE_LABELS: Record<string, string> = {
  SPAM: 'Spam', MULTI_ACCOUNT: 'Çoklu Hesap', INVITE_ABUSE: 'Davet Kötüye Kullanım',
  FAKE_REPORT: 'Sahte Rapor', FAKE_VERIFICATION: 'Sahte Doğrulama', OTHER: 'Diğer',
};
const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Açık', INVESTIGATING: 'Soruşturuluyor', RESOLVED: 'Çözüldü', DISMISSED: 'Reddedildi',
};
const SEVERITY_LABELS: Record<string, string> = {
  LOW: 'Düşük', MEDIUM: 'Orta', HIGH: 'Yüksek', CRITICAL: 'Kritik',
};
const SEVERITY_COLORS: Record<string, string> = {
  LOW: 'bg-gray-600', MEDIUM: 'bg-yellow-600', HIGH: 'bg-orange-600', CRITICAL: 'bg-red-600',
};
const STATUS_COLORS: Record<string, string> = {
  OPEN: 'bg-blue-600', INVESTIGATING: 'bg-yellow-600', RESOLVED: 'bg-green-600', DISMISSED: 'bg-zinc-600',
};

export default function AdminAbusePanel() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'incidents' | 'ip-rules'>('incidents');

  // ── Incident State ─────────────────────────────────────────────────
  const [incidentPage, setIncidentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');

  // ── Create Incident State ──────────────────────────────────────────
  const [showCreate, setShowCreate] = useState(false);
  const [newType, setNewType] = useState('SPAM');
  const [newSeverity, setNewSeverity] = useState('MEDIUM');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // ── IP Rules State ─────────────────────────────────────────────────
  const [ipPage, setIpPage] = useState(1);
  const [ipSearch, setIpSearch] = useState('');
  const [ipFilterAction, setIpFilterAction] = useState('');
  const [newIP, setNewIP] = useState('');
  const [newIPAction, setNewIPAction] = useState('BLOCK');
  const [newIPReason, setNewIPReason] = useState('');

  // ── Queries ────────────────────────────────────────────────────────
  const { data: stats } = useQuery<Stats>({ queryKey: ['abuse-stats'], queryFn: adminService.getAbuseStats });

  const { data: incidentData } = useQuery({
    queryKey: ['abuse-incidents', incidentPage, filterStatus, filterType, filterSeverity],
    queryFn: () => adminService.getAbuseIncidents({
      page: incidentPage, limit: 15,
      ...(filterStatus && { status: filterStatus }),
      ...(filterType && { type: filterType }),
      ...(filterSeverity && { severity: filterSeverity }),
    }),
  });

  const { data: ipData } = useQuery({
    queryKey: ['ip-rules', ipPage, ipFilterAction, ipSearch],
    queryFn: () => adminService.getIPRules({
      page: ipPage, limit: 15,
      ...(ipFilterAction && { action: ipFilterAction }),
      ...(ipSearch && { search: ipSearch }),
    }),
  });

  // ── Mutations ──────────────────────────────────────────────────────
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['abuse-stats'] });
    qc.invalidateQueries({ queryKey: ['abuse-incidents'] });
    qc.invalidateQueries({ queryKey: ['ip-rules'] });
  };

  const createMutation = useMutation({
    mutationFn: (data: { type: string; severity: string; title: string; description?: string }) =>
      adminService.createAbuseIncident(data),
    onSuccess: () => { invalidate(); setShowCreate(false); setNewTitle(''); setNewDesc(''); },
  });

  const assignMutation = useMutation({
    mutationFn: (id: string) => adminService.assignAbuseIncident(id),
    onSuccess: () => { invalidate(); setSelectedIncident(null); },
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes?: string }) =>
      adminService.resolveAbuseIncident(id, { status, resolvedNotes: notes }),
    onSuccess: () => { invalidate(); setSelectedIncident(null); setResolveNotes(''); },
  });

  const addIPMutation = useMutation({
    mutationFn: (data: { ipAddress: string; action: string; reason?: string }) =>
      adminService.addIPRule(data),
    onSuccess: () => { invalidate(); setNewIP(''); setNewIPReason(''); },
  });

  const deleteIPMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteIPRule(id),
    onSuccess: invalidate,
  });

  const incidents = (incidentData as any)?.items as Incident[] ?? [];
  const incidentTotalPages = (incidentData as any)?.totalPages ?? 1;
  const ipRules = (ipData as any)?.items as IPRule[] ?? [];
  const ipTotalPages = (ipData as any)?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard icon={AlertTriangle} label="Açık" value={stats?.open ?? 0} color="bg-blue-600" />
        <StatCard icon={Search} label="Soruşturuluyor" value={stats?.investigating ?? 0} color="bg-yellow-600" />
        <StatCard icon={AlertTriangle} label="Kritik" value={stats?.critical ?? 0} color="bg-red-600" />
        <StatCard icon={Ban} label="IP Engelli" value={stats?.ipBlocked ?? 0} color="bg-red-700" />
        <StatCard icon={Eye} label="IP İzleme" value={stats?.ipMonitored ?? 0} color="bg-amber-600" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab('incidents')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'incidents' ? 'bg-indigo-600 text-white' : 'bg-zinc-700/50 text-zinc-400 hover:bg-zinc-700'}`}
        >
          Olaylar ({stats?.open ?? 0} açık)
        </button>
        <button
          onClick={() => setTab('ip-rules')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'ip-rules' ? 'bg-indigo-600 text-white' : 'bg-zinc-700/50 text-zinc-400 hover:bg-zinc-700'}`}
        >
          IP Kuralları ({(stats?.ipBlocked ?? 0) + (stats?.ipMonitored ?? 0)})
        </button>
      </div>

      {/* ── Incidents Tab ─────────────────────────────────────────── */}
      {tab === 'incidents' && (
        <div className="space-y-4">
          {/* Filters + Create */}
          <div className="flex flex-wrap gap-2 items-center">
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setIncidentPage(1); }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
              <option value="">Tüm Durumlar</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={filterType} onChange={e => { setFilterType(e.target.value); setIncidentPage(1); }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
              <option value="">Tüm Türler</option>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={filterSeverity} onChange={e => { setFilterSeverity(e.target.value); setIncidentPage(1); }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
              <option value="">Tüm Ciddiyet</option>
              {Object.entries(SEVERITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => setShowCreate(true)}
              className="ml-auto flex items-center gap-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition-colors">
              <Plus className="w-4 h-4" /> Yeni Olay
            </button>
          </div>

          {/* Incident Table */}
          <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-700/50 text-zinc-400">
                  <th className="text-left px-4 py-3">Ciddiyet</th>
                  <th className="text-left px-4 py-3">Tür</th>
                  <th className="text-left px-4 py-3">Başlık</th>
                  <th className="text-left px-4 py-3">Durum</th>
                  <th className="text-left px-4 py-3">Atanan</th>
                  <th className="text-left px-4 py-3">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map(item => (
                  <tr key={item.id} onClick={() => setSelectedIncident(item)}
                    className="border-b border-zinc-700/30 hover:bg-zinc-700/30 cursor-pointer transition-colors">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs text-white ${SEVERITY_COLORS[item.severity] ?? 'bg-zinc-600'}`}>
                        {SEVERITY_LABELS[item.severity] ?? item.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{TYPE_LABELS[item.type] ?? item.type}</td>
                    <td className="px-4 py-3 text-zinc-200 font-medium max-w-xs truncate">{item.title}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs text-white ${STATUS_COLORS[item.status] ?? 'bg-zinc-600'}`}>
                        {STATUS_LABELS[item.status] ?? item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{item.assignedTo?.username ?? '—'}</td>
                    <td className="px-4 py-3 text-zinc-500">{new Date(item.createdAt).toLocaleDateString('tr-TR')}</td>
                  </tr>
                ))}
                {incidents.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-8 text-zinc-500">Olay bulunamadı</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {incidentTotalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setIncidentPage(p => Math.max(1, p - 1))} disabled={incidentPage <= 1}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 disabled:opacity-50">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-zinc-400">{incidentPage} / {incidentTotalPages}</span>
              <button onClick={() => setIncidentPage(p => Math.min(incidentTotalPages, p + 1))} disabled={incidentPage >= incidentTotalPages}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 disabled:opacity-50">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── IP Rules Tab ──────────────────────────────────────────── */}
      {tab === 'ip-rules' && (
        <div className="space-y-4">
          {/* Add IP Rule Form */}
          <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4">
            <h3 className="text-sm font-medium text-zinc-300 mb-3">IP Kuralı Ekle</h3>
            <div className="flex flex-wrap gap-2">
              <input value={newIP} onChange={e => setNewIP(e.target.value)} placeholder="IP adresi"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 flex-1 min-w-[180px]" />
              <select value={newIPAction} onChange={e => setNewIPAction(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
                <option value="BLOCK">Engelle</option>
                <option value="MONITOR">İzle</option>
              </select>
              <input value={newIPReason} onChange={e => setNewIPReason(e.target.value)} placeholder="Sebep (opsiyonel)"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 flex-1 min-w-[180px]" />
              <button onClick={() => newIP.trim() && addIPMutation.mutate({ ipAddress: newIP.trim(), action: newIPAction, reason: newIPReason || undefined })}
                disabled={!newIP.trim() || addIPMutation.isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
                <Plus className="w-4 h-4 inline mr-1" /> Ekle
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input value={ipSearch} onChange={e => { setIpSearch(e.target.value); setIpPage(1); }}
                placeholder="IP ara..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-200" />
            </div>
            <select value={ipFilterAction} onChange={e => { setIpFilterAction(e.target.value); setIpPage(1); }}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
              <option value="">Tüm Aksiyonlar</option>
              <option value="BLOCK">Engelli</option>
              <option value="MONITOR">İzleme</option>
            </select>
          </div>

          {/* IP Rules Table */}
          <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-700/50 text-zinc-400">
                  <th className="text-left px-4 py-3">IP Adresi</th>
                  <th className="text-left px-4 py-3">Aksiyon</th>
                  <th className="text-left px-4 py-3">Sebep</th>
                  <th className="text-left px-4 py-3">Ekleyen</th>
                  <th className="text-left px-4 py-3">Bitiş</th>
                  <th className="text-left px-4 py-3">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {ipRules.map(rule => (
                  <tr key={rule.id} className="border-b border-zinc-700/30 hover:bg-zinc-700/30 transition-colors">
                    <td className="px-4 py-3 text-zinc-200 font-mono">{rule.ipAddress}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs text-white ${rule.action === 'BLOCK' ? 'bg-red-600' : 'bg-amber-600'}`}>
                        {rule.action === 'BLOCK' ? 'Engelli' : 'İzleme'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400 max-w-xs truncate">{rule.reason || '—'}</td>
                    <td className="px-4 py-3 text-zinc-400">{rule.addedBy?.username ?? '—'}</td>
                    <td className="px-4 py-3 text-zinc-500">
                      {rule.expiresAt ? new Date(rule.expiresAt).toLocaleDateString('tr-TR') : 'Süresiz'}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={(e) => { e.stopPropagation(); deleteIPMutation.mutate(rule.id); }}
                        className="p-1 text-red-400 hover:text-red-300 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {ipRules.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-8 text-zinc-500">IP kuralı bulunamadı</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* IP Pagination */}
          {ipTotalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setIpPage(p => Math.max(1, p - 1))} disabled={ipPage <= 1}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 disabled:opacity-50">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-zinc-400">{ipPage} / {ipTotalPages}</span>
              <button onClick={() => setIpPage(p => Math.min(ipTotalPages, p + 1))} disabled={ipPage >= ipTotalPages}
                className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 disabled:opacity-50">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Create Incident Modal ─────────────────────────────────── */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-zinc-900 rounded-2xl border border-zinc-700 w-full max-w-lg p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">Yeni Olay Oluştur</h3>
              <button onClick={() => setShowCreate(false)} className="text-zinc-500 hover:text-zinc-300"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3">
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Başlık *"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200" />
              <div className="flex gap-2">
                <select value={newType} onChange={e => setNewType(e.target.value)}
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
                  {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={newSeverity} onChange={e => setNewSeverity(e.target.value)}
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300">
                  {Object.entries(SEVERITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Açıklama (opsiyonel)" rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 resize-none" />
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200">İptal</button>
              <button
                onClick={() => newTitle.trim() && createMutation.mutate({ type: newType, severity: newSeverity, title: newTitle.trim(), description: newDesc || undefined })}
                disabled={!newTitle.trim() || createMutation.isPending}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
                Oluştur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Incident Detail Modal ─────────────────────────────────── */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedIncident(null)}>
          <div className="bg-zinc-900 rounded-2xl border border-zinc-700 w-full max-w-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-100">{selectedIncident.title}</h3>
              <button onClick={() => setSelectedIncident(null)} className="text-zinc-500 hover:text-zinc-300"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className={`px-2 py-0.5 rounded text-xs text-white ${SEVERITY_COLORS[selectedIncident.severity] ?? 'bg-zinc-600'}`}>
                {SEVERITY_LABELS[selectedIncident.severity] ?? selectedIncident.severity}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs text-white ${STATUS_COLORS[selectedIncident.status] ?? 'bg-zinc-600'}`}>
                {STATUS_LABELS[selectedIncident.status] ?? selectedIncident.status}
              </span>
              <span className="px-2 py-0.5 rounded text-xs bg-zinc-700 text-zinc-300">
                {TYPE_LABELS[selectedIncident.type] ?? selectedIncident.type}
              </span>
            </div>

            {selectedIncident.description && (
              <p className="text-sm text-zinc-400">{selectedIncident.description}</p>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-zinc-500">Atanan:</span>
                <span className="ml-2 text-zinc-300">{selectedIncident.assignedTo?.username ?? 'Atanmamış'}</span>
              </div>
              <div>
                <span className="text-zinc-500">Oluşturulma:</span>
                <span className="ml-2 text-zinc-300">{new Date(selectedIncident.createdAt).toLocaleString('tr-TR')}</span>
              </div>
              {selectedIncident.resolvedBy && (
                <>
                  <div>
                    <span className="text-zinc-500">Çözen:</span>
                    <span className="ml-2 text-zinc-300">{selectedIncident.resolvedBy.username}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Çözüm:</span>
                    <span className="ml-2 text-zinc-300">{selectedIncident.resolvedAt ? new Date(selectedIncident.resolvedAt).toLocaleString('tr-TR') : '—'}</span>
                  </div>
                </>
              )}
              {selectedIncident.resolvedNotes && (
                <div className="col-span-2">
                  <span className="text-zinc-500">Çözüm Notu:</span>
                  <p className="mt-1 text-zinc-300 bg-zinc-800 p-2 rounded">{selectedIncident.resolvedNotes}</p>
                </div>
              )}
            </div>

            {/* Related Data */}
            {(() => {
              const userIds = safeParseJSON(selectedIncident.relatedUserIds);
              const ips = safeParseJSON(selectedIncident.relatedIPs);
              return (userIds.length > 0 || ips.length > 0) ? (
                <div className="space-y-2">
                  {userIds.length > 0 && (
                    <div>
                      <span className="text-xs text-zinc-500">İlişkili Kullanıcılar ({userIds.length}):</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {userIds.map((uid: string) => (
                          <span key={uid} className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400 font-mono">{uid}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {ips.length > 0 && (
                    <div>
                      <span className="text-xs text-zinc-500">İlişkili IPler ({ips.length}):</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {ips.map((ip: string) => (
                          <span key={ip} className="px-2 py-0.5 bg-zinc-800 rounded text-xs text-zinc-400 font-mono">{ip}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null;
            })()}

            {/* Actions */}
            {(selectedIncident.status === 'OPEN' || selectedIncident.status === 'INVESTIGATING') && (
              <div className="space-y-3 pt-2 border-t border-zinc-700">
                {selectedIncident.status === 'OPEN' && !selectedIncident.assignedTo && (
                  <button onClick={() => assignMutation.mutate(selectedIncident.id)}
                    disabled={assignMutation.isPending}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
                    <UserPlus className="w-4 h-4" /> Üzerime Al
                  </button>
                )}

                <textarea value={resolveNotes} onChange={e => setResolveNotes(e.target.value)}
                  placeholder="Çözüm notu (opsiyonel)" rows={2}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 resize-none" />
                <div className="flex gap-2">
                  <button onClick={() => resolveMutation.mutate({ id: selectedIncident.id, status: 'RESOLVED', notes: resolveNotes || undefined })}
                    disabled={resolveMutation.isPending}
                    className="flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
                    <CheckCircle className="w-4 h-4" /> Çözüldü
                  </button>
                  <button onClick={() => resolveMutation.mutate({ id: selectedIncident.id, status: 'DISMISSED', notes: resolveNotes || undefined })}
                    disabled={resolveMutation.isPending}
                    className="flex items-center gap-1 px-4 py-2 bg-zinc-600 hover:bg-zinc-700 text-white text-sm rounded-lg disabled:opacity-50 transition-colors">
                    <XCircle className="w-4 h-4" /> Reddet
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  return (
    <div className="bg-zinc-800/50 rounded-xl border border-zinc-700/50 p-4 flex items-center gap-3">
      <div className={`p-2 rounded-lg ${color}`}><Icon className="w-5 h-5 text-white" /></div>
      <div>
        <p className="text-2xl font-bold text-zinc-100">{value}</p>
        <p className="text-xs text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

function safeParseJSON(str: string): string[] {
  try { return JSON.parse(str); } catch { return []; }
}
