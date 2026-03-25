'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  hideClose?: boolean;
}

export function Modal({ open, onClose, title, description, children, className, hideClose }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm animate-in fade-in-0" />
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2',
            'rounded-xl bg-surface-800 shadow-2xl',
            'animate-in fade-in-0 zoom-in-95',
            className,
          )}
          onEscapeKeyDown={onClose}
        >
          {(title || !hideClose) && (
            <div className="flex items-center justify-between px-6 pt-5 pb-1">
              {title && (
                <Dialog.Title className="text-lg font-semibold text-white">
                  {title}
                </Dialog.Title>
              )}
              {!hideClose && (
                <Dialog.Close asChild>
                  <button
                    onClick={onClose}
                    className="ml-auto rounded p-1 text-zinc-400 hover:text-white transition-colors"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </Dialog.Close>
              )}
            </div>
          )}
          {description && (
            <Dialog.Description className="px-6 py-1 text-sm text-zinc-400">
              {description}
            </Dialog.Description>
          )}
          <div className="px-6 pb-6 pt-2">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
