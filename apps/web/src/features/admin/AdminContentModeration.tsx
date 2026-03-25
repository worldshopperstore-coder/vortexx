'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@/services/admin.service';
import {
  Search, ChevronLeft, ChevronRight, Trash2, MessageSquare,
  Paperclip, AlertTriangle, CheckSquare, Square,
} from 'lucide-react';

interface MessageRow {
  id: string;
  channelId: string;
  content: string;
  type: string;
  createdAt: string;
  isPinned: boolean;
  author: { id: string; username: string; tag: string; avatarKey: string | null };
  channel: { id: string; name: string; serverId: string | null };
  attachments: { id: string; fileName: string; contentType: string }[];
  _count: { reactions: number };
}

interface Pagination {
  page: number; limit: number; total: number; totalPages: number;
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Az önce';
  if (mins < 60) return `${mins}dk`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}sa`;
  return `${Math.floor(hours / 24)}g`;
}

export default function AdminContentModeration() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.searchMessages({
        page,
        query: searchQuery || undefined,
        authorId: authorFilter || undefined,
      });
      setMessages(res.messages);
      setPagination(res.pagination);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, authorFilter]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMessages();
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === messages.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(messages.map((m) => m.id)));
    }
  };

  const handleDelete = async (messageId: string) => {
    if (!confirm('Bu mesajı silmek istediğinize emin misiniz?')) return;
    setDeleting(true);
    try {
      await adminService.deleteMessage(messageId, 'Admin moderasyon');
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      setSelected((prev) => { const n = new Set(prev); n.delete(messageId); return n; });
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`${selected.size} mesajı silmek istediğinize emin misiniz?`)) return;
    setDeleting(true);
    try {
      await adminService.bulkDeleteMessages([...selected], 'Admin toplu silme');
      setMessages((prev) => prev.filter((m) => !selected.has(m.id)));
      setSelected(new Set());
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">İçerik Moderasyonu</h2>
        {selected.size > 0 && (
          <button
            onClick={handleBulkDelete}
            disabled={deleting}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg disabled:opacity-50 transition"
          >
            <Trash2 className="w-4 h-4" />
            {selected.size} mesaj sil
          </button>
        )}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Mesaj içeriğinde ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder-zinc-500"
          />
        </div>
        <input
          type="text"
          placeholder="Kullanıcı ID"
          value={authorFilter}
          onChange={(e) => setAuthorFilter(e.target.value)}
          className="w-48 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder-zinc-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition"
        >
          Ara
        </button>
      </form>

      {/* Messages Table */}
      <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
            <MessageSquare className="w-10 h-10 mb-2" />
            <p>Mesaj bulunamadı</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-2 bg-zinc-800/50 border-b border-zinc-800 text-xs text-zinc-500">
              <button onClick={toggleAll} className="flex-shrink-0">
                {selected.size === messages.length
                  ? <CheckSquare className="w-4 h-4 text-indigo-400" />
                  : <Square className="w-4 h-4" />}
              </button>
              <span className="w-32">Kullanıcı</span>
              <span className="flex-1">İçerik</span>
              <span className="w-24">Kanal</span>
              <span className="w-16 text-right">Zaman</span>
              <span className="w-16 text-right">İşlem</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-zinc-800">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-800/30 transition ${
                    selected.has(msg.id) ? 'bg-indigo-950/20' : ''
                  }`}
                >
                  <button onClick={() => toggleSelect(msg.id)} className="flex-shrink-0">
                    {selected.has(msg.id)
                      ? <CheckSquare className="w-4 h-4 text-indigo-400" />
                      : <Square className="w-4 h-4 text-zinc-600" />}
                  </button>
                  <span className="w-32 text-sm text-zinc-300 truncate" title={msg.author.username}>
                    {msg.author.username}
                  </span>
                  <div className="flex-1 min-w-0 flex items-center gap-1.5">
                    <p className="text-sm text-zinc-300 truncate">
                      {msg.content || <span className="italic text-zinc-500">Boş mesaj</span>}
                    </p>
                    {msg.attachments.length > 0 && (
                      <Paperclip className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                    )}
                    {msg.isPinned && (
                      <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
                    )}
                  </div>
                  <span className="w-24 text-xs text-zinc-500 truncate">
                    #{msg.channel?.name ?? '—'}
                  </span>
                  <span className="w-16 text-xs text-zinc-500 text-right">
                    {timeAgo(msg.createdAt)}
                  </span>
                  <div className="w-16 flex justify-end">
                    <button
                      onClick={() => handleDelete(msg.id)}
                      disabled={deleting}
                      className="p-1 rounded hover:bg-red-900/40 text-red-400 hover:text-red-300 transition disabled:opacity-50"
                      title="Mesajı sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-zinc-400">
          <span>
            Toplam {pagination.total} mesaj — Sayfa {pagination.page}/{pagination.totalPages}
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
