'use client';

import { Menu, Hash, Users, Download } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';
import { useInstallPrompt } from '@/hooks/use-install-prompt';

interface MobileHeaderProps {
  title?: string;
  showChannelList?: boolean;
  showMemberToggle?: boolean;
}

export function MobileHeader({ title, showChannelList = true, showMemberToggle = false }: MobileHeaderProps) {
  const { setMobileSidebar, setMobileChannelList, toggleMemberList } = useUIStore();
  const { canInstall, install } = useInstallPrompt();

  return (
    <div className="flex md:hidden items-center gap-2 h-12 px-3 bg-surface-800 border-b border-surface-700 shrink-0">
      {/* Hamburger — opens server sidebar */}
      <button
        onClick={() => setMobileSidebar(true)}
        className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-surface-600 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Channel list toggle */}
      {showChannelList && (
        <button
          onClick={() => setMobileChannelList(true)}
          className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-surface-600 transition-colors"
        >
          <Hash size={18} />
        </button>
      )}

      {/* Title */}
      {title && (
        <span className="flex-1 text-sm font-semibold text-white truncate">{title}</span>
      )}
      {!title && <span className="flex-1" />}

      {/* Member list toggle */}
      {showMemberToggle && (
        <button
          onClick={toggleMemberList}
          className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-surface-600 transition-colors"
        >
          <Users size={18} />
        </button>
      )}

      {/* Install PWA */}
      {canInstall && (
        <button
          onClick={install}
          className="p-1.5 rounded text-brand-400 hover:text-brand-300 hover:bg-surface-600 transition-colors"
          title="Uygulamayı Yükle"
        >
          <Download size={18} />
        </button>
      )}
    </div>
  );
}
