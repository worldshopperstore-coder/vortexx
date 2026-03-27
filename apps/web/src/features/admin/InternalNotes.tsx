'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import {
  StickyNote, Plus, Trash2, Edit3, Check, X, ChevronLeft, ChevronRight,
} from 'lucide-react';

type Note = {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: { id: string; username: string; tag: string; avatarKey: string | null; role: string };
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function InternalNotes({ targetType, targetId }: { targetType: string; targetId: string }) {
  const qc = useQueryClient();
  const qk = ['internal-notes', targetType, targetId];
  const [page, setPage] = useState(1);
  const [newContent, setNewContent] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const notesQ = useQuery({
    queryKey: [...qk, page],
    queryFn: () => adminService.getInternalNotes(targetType, targetId, { page, limit: 10 }),
  });

  const createMut = useMutation({
    mutationFn: (content: string) => adminService.createInternalNote(targetType, targetId, content),
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); setNewContent(''); },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      adminService.updateInternalNote(id, content),
    onSuccess: () => { qc.invalidateQueries({ queryKey: qk }); setEditId(null); },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminService.deleteInternalNote(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const notes: Note[] = notesQ.data?.data ?? [];
  const totalPages = notesQ.data?.totalPages ?? 1;

  return (
    <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-white flex items-center gap-2">
        <StickyNote className="w-4 h-4 text-yellow-400" />
        İç Notlar
        <span className="text-xs text-zinc-500 font-normal">(sadece admin personeli görür)</span>
      </h3>

      {/* New note */}
      <div className="flex gap-2">
        <textarea
          className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500 resize-none focus:outline-none focus:border-indigo-500"
          placeholder="Yeni not ekle..."
          rows={2}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
        />
        <button
          onClick={() => newContent.trim() && createMut.mutate(newContent.trim())}
          disabled={!newContent.trim() || createMut.isPending}
          className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 self-end"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Notes list */}
      {notesQ.isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => <div key={i} className="h-16 bg-zinc-900/50 rounded-lg animate-pulse" />)}
        </div>
      ) : notes.length === 0 ? (
        <p className="text-sm text-zinc-500">Henüz not yok</p>
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="bg-zinc-900/50 rounded-lg p-3 group">
              {editId === n.id ? (
                <div className="flex gap-2">
                  <textarea
                    className="flex-1 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white resize-none focus:outline-none"
                    rows={2}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                  />
                  <div className="flex flex-col gap-1 self-end">
                    <button
                      onClick={() => editContent.trim() && updateMut.mutate({ id: n.id, content: editContent.trim() })}
                      disabled={updateMut.isPending}
                      className="p-1.5 text-green-400 hover:text-green-300"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setEditId(null)} className="p-1.5 text-zinc-400 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-zinc-300 whitespace-pre-wrap">{n.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-zinc-500">
                      {n.author.username}#{n.author.tag} — {formatDate(n.createdAt)}
                      {n.updatedAt !== n.createdAt && ' (düzenlendi)'}
                    </p>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditId(n.id); setEditContent(n.content); }}
                        className="p-1 text-zinc-500 hover:text-white"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteMut.mutate(n.id)}
                        className="p-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-zinc-500">Sayfa {page} / {totalPages}</span>
          <div className="flex gap-1">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}
              className="p-1 rounded hover:bg-zinc-700 text-zinc-400 disabled:opacity-30">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
              className="p-1 rounded hover:bg-zinc-700 text-zinc-400 disabled:opacity-30">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
