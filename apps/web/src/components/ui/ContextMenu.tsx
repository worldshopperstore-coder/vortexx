'use client';

import * as ContextMenuPrimitive from '@radix-ui/react-context-menu';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ContextMenuItem {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
  separator?: false;
}

export interface ContextMenuSeparator {
  separator: true;
}

type ContextMenuEntry = ContextMenuItem | ContextMenuSeparator;

interface ContextMenuProps {
  trigger: ReactNode;
  items: ContextMenuEntry[];
}

export function ContextMenu({ trigger, items }: ContextMenuProps) {
  return (
    <ContextMenuPrimitive.Root>
      <ContextMenuPrimitive.Trigger asChild>{trigger}</ContextMenuPrimitive.Trigger>
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Content
          className={cn(
            'z-50 min-w-[180px] overflow-hidden rounded-lg bg-surface-900 p-1 shadow-xl',
            'animate-in fade-in-0 zoom-in-95',
          )}
        >
          {items.map((item, i) => {
            if ('separator' in item && item.separator) {
              return (
                <ContextMenuPrimitive.Separator
                  key={i}
                  className="my-1 h-px bg-surface-700"
                />
              );
            }
            const menuItem = item as ContextMenuItem;
            return (
              <ContextMenuPrimitive.Item
                key={i}
                disabled={menuItem.disabled}
                onSelect={menuItem.onClick}
                className={cn(
                  'flex items-center gap-2 rounded px-3 py-1.5 text-sm outline-none cursor-pointer transition-colors',
                  menuItem.variant === 'danger'
                    ? 'text-red-400 hover:bg-red-500 hover:text-white'
                    : 'text-zinc-300 hover:bg-surface-700 hover:text-white',
                  menuItem.disabled && 'pointer-events-none opacity-40',
                )}
              >
                {menuItem.icon && <span className="h-4 w-4">{menuItem.icon}</span>}
                {menuItem.label}
              </ContextMenuPrimitive.Item>
            );
          })}
        </ContextMenuPrimitive.Content>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}
