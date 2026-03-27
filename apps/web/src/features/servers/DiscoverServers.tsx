'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Search, Filter, Compass, Gamepad2, Music, GraduationCap, FlaskConical, Tv, Users, MoreHorizontal, Loader2, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { serverService } from '@/services/server.service';
import { ServerCard } from '@/features/servers/ServerCard';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Popüler' },
  { value: 'newest', label: 'Yeni' },
  { value: 'members', label: 'Üye Sayısı' },
] as const;

const CATEGORY_ICONS: Record<string, typeof Gamepad2> = {
  GAMING: Gamepad2,
  MUSIC: Music,
  EDUCATION: GraduationCap,
  SCIENCE: FlaskConical,
  ENTERTAINMENT: Tv,
  COMMUNITY: Users,
  OTHER: MoreHorizontal,
};

const CATEGORY_LABELS: Record<string, string> = {
  GAMING: 'Oyun',
  MUSIC: 'Müzik',
  EDUCATION: 'Eğitim',
  SCIENCE: 'Bilim',
  ENTERTAINMENT: 'Eğlence',
  COMMUNITY: 'Topluluk',
  OTHER: 'Diğer',
};

const VERIFICATION_OPTIONS = [
  { value: '', label: 'Tümü' },
  { value: 'VERIFIED', label: 'Doğrulanmış' },
  { value: 'OFFICIAL', label: 'Resmi' },
  { value: 'CREATOR', label: 'İçerik Üretici' },
] as const;

export default function DiscoverServers() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Trust filters
  const [verification, setVerification] = useState('');
  const [minBoostLevel, setMinBoostLevel] = useState(0);
  const [minMembers, setMinMembers] = useState(0);

  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Debounce search
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);
  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer) clearTimeout(searchTimer);
    const timer = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(1);
    }, 400);
    setSearchTimer(timer);
  };

  const queryParams = useMemo(() => ({
    search: debouncedSearch || undefined,
    category: category || undefined,
    sort,
    verification: verification || undefined,
    minBoostLevel: minBoostLevel > 0 ? minBoostLevel : undefined,
    minMembers: minMembers > 0 ? minMembers : undefined,
    page,
    limit: 24,
  }), [debouncedSearch, category, sort, verification, minBoostLevel, minMembers, page]);

  const { data, isLoading } = useQuery({
    queryKey: ['discover-servers', queryParams],
    queryFn: () => serverService.discoverServers(queryParams),
  });

  const joinMutation = useMutation({
    mutationFn: (serverId: string) => serverService.joinDiscoveredServer(serverId),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['discover-servers'] });
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      if (result.joined) {
        router.push(`/channels/${result.server.id}`);
      }
    },
    onSettled: () => setJoiningId(null),
  });

  const handleJoin = (serverId: string) => {
    setJoiningId(serverId);
    joinMutation.mutate(serverId);
  };

  const handleNavigate = (serverId: string) => {
    router.push(`/channels/${serverId}`);
  };

  const activeFiltersCount = [verification, minBoostLevel > 0, minMembers > 0].filter(Boolean).length;

  return (
    <div className="flex flex-col h-full bg-surface-900">
      {/* Header */}
      <div className="shrink-0 border-b border-surface-700 px-6 py-5">
        <div className="flex items-center gap-3 mb-4">
          <Compass size={28} className="text-brand-400" />
          <div>
            <h1 className="text-xl font-bold text-white">Sunucu Keşfet</h1>
            <p className="text-sm text-zinc-400">Toplulukları keşfet ve katıl</p>
          </div>
        </div>

        {/* Search + Sort */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Sunucu ara..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface-800 border border-surface-600 rounded-lg text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-surface-800 border border-surface-600 rounded-lg text-sm text-zinc-300 focus:outline-none focus:border-brand-500"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors',
              showFilters || activeFiltersCount > 0
                ? 'bg-brand-500/20 border-brand-500/50 text-brand-300'
                : 'bg-surface-800 border-surface-600 text-zinc-400 hover:text-white',
            )}
          >
            <SlidersHorizontal size={16} />
            Filtreler
            {activeFiltersCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-brand-500 text-white text-xs rounded-full">{activeFiltersCount}</span>
            )}
          </button>
        </div>

        {/* Trust Filters Panel */}
        {showFilters && (
          <div className="mt-3 p-4 bg-surface-800 border border-surface-600 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white flex items-center gap-2">
                <Filter size={14} />
                Güven Filtreleri
              </h3>
              <button
                onClick={() => { setVerification(''); setMinBoostLevel(0); setMinMembers(0); }}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Sıfırla
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Doğrulama</label>
                <select
                  value={verification}
                  onChange={(e) => { setVerification(e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 bg-surface-700 border border-surface-600 rounded text-sm text-zinc-300 focus:outline-none focus:border-brand-500"
                >
                  {VERIFICATION_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Min. Boost Seviyesi</label>
                <select
                  value={minBoostLevel}
                  onChange={(e) => { setMinBoostLevel(+e.target.value); setPage(1); }}
                  className="w-full px-2 py-1.5 bg-surface-700 border border-surface-600 rounded text-sm text-zinc-300 focus:outline-none focus:border-brand-500"
                >
                  <option value={0}>Fark Etmez</option>
                  <option value={1}>Seviye 1+</option>
                  <option value={2}>Seviye 2+</option>
                  <option value={3}>Seviye 3</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Min. Üye Sayısı</label>
                <input
                  type="number"
                  min={0}
                  value={minMembers || ''}
                  placeholder="0"
                  onChange={(e) => { setMinMembers(+e.target.value || 0); setPage(1); }}
                  className="w-full px-2 py-1.5 bg-surface-700 border border-surface-600 rounded text-sm text-zinc-300 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Category Tabs */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-thin pb-1">
          <button
            onClick={() => { setCategory(''); setPage(1); }}
            className={cn(
              'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              !category ? 'bg-brand-500 text-white' : 'bg-surface-700 text-zinc-400 hover:text-white hover:bg-surface-600',
            )}
          >
            <Compass size={14} />
            Tümü
          </button>
          {Object.entries(CATEGORY_ICONS).map(([key, Icon]) => (
            <button
              key={key}
              onClick={() => { setCategory(key === category ? '' : key); setPage(1); }}
              className={cn(
                'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                category === key
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface-700 text-zinc-400 hover:text-white hover:bg-surface-600',
              )}
            >
              <Icon size={14} />
              {CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-brand-400" />
          </div>
        ) : data?.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
            <Compass size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">Sunucu bulunamadı</p>
            <p className="text-sm mt-1">Farklı filtreler veya arama terimleri deneyin</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {data?.items.map((server) => (
                <ServerCard
                  key={server.id}
                  server={server}
                  onJoin={handleJoin}
                  onNavigate={handleNavigate}
                  joining={joiningId === server.id}
                />
              ))}
            </div>

            {/* Pagination */}
            {data && data.total > data.limit && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="px-4 py-2 bg-surface-700 text-sm text-zinc-300 rounded-lg hover:bg-surface-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Önceki
                </button>
                <span className="text-sm text-zinc-400">
                  Sayfa {page} / {Math.ceil(data.total / data.limit)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={!data.hasMore}
                  className="px-4 py-2 bg-surface-700 text-sm text-zinc-300 rounded-lg hover:bg-surface-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sonraki
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
