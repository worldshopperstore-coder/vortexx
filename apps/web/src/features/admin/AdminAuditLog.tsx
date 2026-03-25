'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/admin.service';
import {
  ChevronLeft, ChevronRight, Filter, FileText, Settings, UserMinus, UserPlus,
  Hash, Shield, Trash2, MessageSquare, Link, Bot, Clock,
} from 'lucide-react';

interface AuditLogRow {
  id: string;
  serverId: string;
  actorId: string;
  action: string;
  targetId: string | null;
  targetType: string | null;
  reason: string | null;
  changes: string | null;
  createdAt: string;
  actor: { id: string; username: string; tag: string; avatarKey: string | null };
  server: { id: string; name: string; iconKey: string | null };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ACTION_OPTIONS = [
  'all', 'SERVER_UPDATE', 'CHANNEL_CREATE', 'CHANNEL_UPDATE', 'CHANNEL_DELETE',
  'MEMBER_KICK', 'MEMBER_BAN', 'MEMBER_UNBAN', 'MEMBER_TIMEOUT',
  'ROLE_CREATE', 'ROLE_UPDATE', 'ROLE_DELETE',
  'MESSAGE_DELETE', 'MESSAGE_BULK_DELETE', 'INVITE_CREATE', 'INVITE_DELETE', 'BOT_ADD',
];

const ACTION_ICONS: Record<string, React.ReactNode> = {
  SERVER_UPDATE: <Settings className="w-4 h-4" />,
  CHANNEL_CREATE: <Hash className="w-4 h-4 text-green-400" />,
  CHANNEL_UPDATE: <Hash className="w-4 h-4 text-yellow-400" />,
  CHANNEL_DELETE: <Hash className="w-4 h-4 text-red-400" />,
  MEMBER_KICK: <UserMinus className="w-4 h-4 text-orange-400" />,
  MEMBER_BAN: <UserMinus className="w-4 h-4 text-red-400" />,
  MEMBER_UNBAN: <UserPlus className="w-4 h-4 text-green-400" />,
  MEMBER_TIMEOUT: <Clock className="w-4 h-4 text-yellow-400" />,
  ROLE_CREATE: <Shield className="w-4 h-4 text-green-400" />,
  ROLE_UPDATE: <Shield className="w-4 h-4 text-yellow-400" />,
  ROLE_DELETE: <Shield className="w-4 h-4 text-red-400" />,
  MESSAGE_DELETE: <Trash2 className="w-4 h-4 text-red-400" />,
  MESSAGE_BULK_DELETE: <MessageSquare className="w-4 h-4 text-red-400" />,
  INVITE_CREATE: <Link className="w-4 h-4 text-green-400" />,
  INVITE_DELETE: <Link className="w-4 h-4 text-red-400" />,
  BOT_ADD: <Bot className="w-4 h-4 text-blue-400" />,
};

function actionLabel(action: string) {
  return action.replace(/_/g, ' ');
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Az önce';
  if (mins < 60) return `${mins}dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}sa önce`;
  const days = Math.floor(hours / 24);
  return `${days}g önce`;
}

export default function AdminAuditLog() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('all');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAuditLogs({ page, action });
      setLogs(res.logs);
      setPagination(res.pagination);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, action]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Audit Log</h2>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-zinc-400" />
          <select
            value={action}
            onChange={(e) => { setAction(e.target.value); setPage(1); }}
            className="bg-zinc-800 text-zinc-200 text-sm rounded-lg px-3 py-1.5 border border-zinc-700"
          >
            {ACTION_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a === 'all' ? 'Tüm Aksiyonlar' : actionLabel(a)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
            <FileText className="w-10 h-10 mb-2" />
            <p>Audit log kaydı bulunamadı</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {logs.map((log) => (
              <div key={log.id}>
                <button
                  onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/50 transition text-left"
                >
                  <div className="flex-shrink-0">
                    {ACTION_ICONS[log.action] ?? <FileText className="w-4 h-4 text-zinc-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-white">{log.actor.username}</span>
                    <span className="text-sm text-zinc-400 mx-1.5">→</span>
                    <span className="text-sm text-indigo-400 font-mono">{actionLabel(log.action)}</span>
                    {log.targetId && (
                      <span className="text-xs text-zinc-500 ml-2 truncate">
                        ({log.targetType}: {log.targetId.slice(0, 8)}…)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
                      {log.server.name}
                    </span>
                    <span className="text-xs text-zinc-500 whitespace-nowrap">
                      {timeAgo(log.createdAt)}
                    </span>
                  </div>
                </button>

                {expandedId === log.id && (
                  <div className="px-4 pb-3 pt-0 ml-7 space-y-1 text-xs text-zinc-400">
                    <p><span className="text-zinc-500">ID:</span> {log.id}</p>
                    <p><span className="text-zinc-500">Aktör:</span> {log.actor.username}#{log.actor.tag}</p>
                    <p><span className="text-zinc-500">Sunucu:</span> {log.server.name} ({log.serverId.slice(0, 8)}…)</p>
                    {log.reason && <p><span className="text-zinc-500">Sebep:</span> {log.reason}</p>}
                    {log.changes && (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-indigo-400 hover:text-indigo-300">
                          Değişiklikler
                        </summary>
                        <pre className="mt-1 bg-zinc-950 rounded p-2 text-xs overflow-x-auto max-h-40">
                          {JSON.stringify(JSON.parse(log.changes), null, 2)}
                        </pre>
                      </details>
                    )}
                    <p>
                      <span className="text-zinc-500">Tarih:</span>{' '}
                      {new Date(log.createdAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-zinc-400">
          <span>
            Toplam {pagination.total} kayıt — Sayfa {pagination.page}/{pagination.totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
