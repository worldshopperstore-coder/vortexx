'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Compass, Settings, Headphones, Mic, MicOff, ShoppingBag, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, buildStorageUrl } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { serverService } from '@/services/server.service';
import NotificationDropdown from '@/features/notifications/NotificationDropdown';

export function ServerSidebar() {
  const router = useRouter();
  const params = useParams<{ serverId?: string }>();
  const activeServerId = params.serverId;
  const user = useAuthStore((s) => s.user);
  const { setCreateServerModal, toggleSettingsDrawer, isMuted, isDeafened, closeMobileOverlays } = useUIStore();

  const { data: servers = [] } = useQuery({
    queryKey: ['servers'],
    queryFn: () => serverService.getMyServers(),
    select: (d) => d as Array<{ id: string; name: string; iconUrl: string | null }>,
  });

  return (
    <aside
      onClick={(e) => {
        // Close mobile overlays when navigating via sidebar links
        if ((e.target as HTMLElement).closest('a')) closeMobileOverlays();
      }}
      className="flex h-full w-[72px] flex-col items-center bg-surface-900 py-3 gap-2 overflow-y-auto overflow-x-visible scrollbar-thin"
    >
      {/* DM / Home */}
      <Tooltip content="Direct Messages" side="right">
        <Link href="/channels/me" className="group relative">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-[50%] transition-all duration-200',
              'bg-surface-700 text-brand-400 group-hover:rounded-[16px] group-hover:bg-brand-500 group-hover:text-white',
              !activeServerId && 'rounded-[16px] bg-brand-500 text-white',
            )}
          >
            <svg width="28" height="28" viewBox="0 0 36 36" fill="currentColor">
              <path d="M13 10h10v2H13zM13 14h10v2H13zM13 18h7v2h-7z" />
              <path fillRule="evenodd" d="M4 6a2 2 0 012-2h24a2 2 0 012 2v18a2 2 0 01-2 2H20l-4 4-4-4H6a2 2 0 01-2-2V6zm2 0v18h10.83l1.17 1.17L19.17 24H30V6H6z" />
            </svg>
          </div>
          {!activeServerId && (
            <span className="absolute left-0 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-r bg-white" />
          )}
        </Link>
      </Tooltip>

      <div className="w-8 h-px bg-surface-600" />

      {/* Server list */}
      {servers.map((srv) => (
        <Tooltip key={srv.id} content={srv.name} side="right">
          <Link href={`/channels/${srv.id}`} className="group relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-[50%] transition-all duration-200 overflow-hidden',
                'group-hover:rounded-[16px]',
                activeServerId === srv.id && 'rounded-[16px]',
              )}
            >
              {srv.iconUrl ? (
                <Avatar src={srv.iconUrl} username={srv.name} size={48} className="rounded-none" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-surface-700 group-hover:bg-brand-500 text-white font-semibold text-sm transition-colors">
                  {srv.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </motion.div>
            {activeServerId === srv.id && (
              <span className="absolute left-0 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-r bg-white" />
            )}
          </Link>
        </Tooltip>
      ))}

      {/* Add server */}
      <Tooltip content="Add a Server" side="right">
        <button
          onClick={() => setCreateServerModal(true)}
          className="flex h-12 w-12 items-center justify-center rounded-[50%] bg-surface-700 text-green-400 hover:rounded-[16px] hover:bg-green-500 hover:text-white transition-all duration-200"
        >
          <Plus size={24} />
        </button>
      </Tooltip>

      <Tooltip content="Discover Servers" side="right">
        <button
          onClick={() => { closeMobileOverlays(); router.push('/explore'); }}
          className="flex h-12 w-12 items-center justify-center rounded-[50%] bg-surface-700 text-green-400 hover:rounded-[16px] hover:bg-green-500 hover:text-white transition-all duration-200"
        >
          <Compass size={22} />
        </button>
      </Tooltip>

      {/* Shop */}
      <Tooltip content="Kozmetik Mağaza" side="right">
        <button
          onClick={() => useUIStore.getState().openCosmeticShop()}
          className="flex h-12 w-12 items-center justify-center rounded-[50%] bg-surface-700 text-purple-400 hover:rounded-[16px] hover:bg-purple-500 hover:text-white transition-all duration-200"
        >
          <ShoppingBag size={22} />
        </button>
      </Tooltip>

      {/* Leaderboard */}
      <Tooltip content="Sıralama Tablosu" side="right">
        <Link
          href="/leaderboard"
          className="flex h-12 w-12 items-center justify-center rounded-[50%] bg-surface-700 text-yellow-400 hover:rounded-[16px] hover:bg-yellow-500 hover:text-white transition-all duration-200"
        >
          <Trophy size={22} />
        </Link>
      </Tooltip>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User controls */}
      {user && (
        <div className="flex flex-col items-center gap-1 border-t border-surface-700 pt-2">
          <Tooltip content={isMuted ? 'Unmute' : 'Mute'} side="right">
            <button
              onClick={() => useUIStore.getState().setMuted(!isMuted)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded hover:bg-surface-600 transition-colors',
                isMuted ? 'text-red-400' : 'text-zinc-400 hover:text-white',
              )}
            >
              {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          </Tooltip>
          <Tooltip content={isDeafened ? 'Undeafen' : 'Deafen'} side="right">
            <button
              onClick={() => useUIStore.getState().setDeafened(!isDeafened)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded hover:bg-surface-600 transition-colors',
                isDeafened ? 'text-red-400' : 'text-zinc-400 hover:text-white',
              )}
            >
              <Headphones size={16} />
            </button>
          </Tooltip>
          <Tooltip content="User Settings" side="right">
            <button
              onClick={() => toggleSettingsDrawer()}
              className="flex h-8 w-8 items-center justify-center rounded text-zinc-400 hover:bg-surface-600 hover:text-white transition-colors"
            >
              <Settings size={16} />
            </button>
          </Tooltip>
          <NotificationDropdown />
          <button onClick={() => toggleSettingsDrawer()} className="mt-1">
            <Avatar
              src={buildStorageUrl(user.avatarKey ?? null)}
              username={user.username}
              size={32}
              status="ONLINE"
              showStatus
            />
          </button>
        </div>
      )}
    </aside>
  );
}
