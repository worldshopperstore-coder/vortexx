'use client';

import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Search } from 'lucide-react';
import { messageService } from '@/services/message.service';
import { useUIStore } from '@/stores/ui.store';
import { Avatar } from '@/components/ui/Avatar';
import { buildStorageUrl, formatTimestamp } from '@/lib/utils';
import type { IMessage } from '@/stores/message.store';

interface SearchPanelProps {
  channelId: string;
}

export function SearchPanel({ channelId }: SearchPanelProps) {
  const toggleSearchPanel = useUIStore((s) => s.toggleSearchPanel);
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: results = [], isLoading, isFetching } = useQuery({
    queryKey: ['search', channelId, searchTerm],
    queryFn: () => messageService.searchMessages(channelId, searchTerm),
    enabled: !!channelId && searchTerm.length >= 2,
  });

  const handleSearch = useCallback(() => {
    if (query.trim().length >= 2) {
      setSearchTerm(query.trim());
    }
  }, [query]);

  return (
    <div className="flex h-full w-80 flex-col border-l border-surface-600 bg-surface-700">
      {/* Header */}
      <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-surface-600 px-4">
        <span className="font-semibold text-white text-sm">Mesaj Ara</span>
        <button onClick={toggleSearchPanel} className="p-1 text-zinc-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Search input */}
      <div className="p-3 border-b border-surface-600">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Mesajlarda ara..."
            className="vortex-input w-full pl-9 pr-3 py-2 text-sm"
            autoFocus
          />
        </div>
        {searchTerm && (
          <p className="mt-2 text-xs text-zinc-500">
            {isFetching ? 'Aranıyor...' : `${(results as IMessage[]).length} sonuç bulundu`}
          </p>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && searchTerm ? (
          <div className="flex items-center justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : !searchTerm ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
            <Search size={32} className="text-zinc-600" />
            <p className="text-sm text-zinc-400">Arama yapmak için bir şey yazın</p>
            <p className="text-xs text-zinc-600">En az 2 karakter gerekli</p>
          </div>
        ) : (results as IMessage[]).length === 0 && !isFetching ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
            <Search size={32} className="text-zinc-600" />
            <p className="text-sm text-zinc-400">Sonuç bulunamadı</p>
          </div>
        ) : (
          <div className="flex flex-col gap-px p-2">
            {(results as IMessage[]).map((msg) => (
              <div
                key={msg.id}
                className="rounded-lg bg-surface-800 p-3 hover:bg-surface-600/60 transition-colors"
              >
                <div className="flex items-start gap-2">
                  <Avatar
                    src={buildStorageUrl(msg.author.avatarKey)}
                    username={msg.author.username}
                    size={32}
                    className="flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-white truncate">
                        {msg.author.username}
                      </span>
                      <time className="text-[10px] text-zinc-600">
                        {formatTimestamp(msg.createdAt)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-sm text-zinc-300 break-words line-clamp-3">
                      {highlightMatch(msg.content, searchTerm)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function highlightMatch(text: string, term: string): React.ReactNode {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === term.toLowerCase() ? (
      <mark key={i} className="bg-brand-500/30 text-white rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
