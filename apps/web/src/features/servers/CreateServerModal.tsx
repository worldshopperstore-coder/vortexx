'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { serverService } from '@/services/server.service';
import { useUIStore } from '@/stores/ui.store';

type Step = 'choose' | 'create' | 'join';

export function CreateServerModal() {
  const { createServerModal, setCreateServerModal } = useUIStore();
  const [step, setStep] = useState<Step>('choose');
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: () =>
      serverService.createServer({ name: name.trim() }, iconFile ?? undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      handleClose();
    },
  });

  const { mutate: join, isPending: isJoining } = useMutation({
    mutationFn: () => {
      const code = inviteCode.trim().split('/').pop() ?? '';
      return serverService.joinByInvite(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['servers'] });
      handleClose();
    },
  });

  const handleClose = () => {
    setCreateServerModal(false);
    setStep('choose');
    setName('');
    setInviteCode('');
    setIconFile(null);
    setIconPreview(null);
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
  };

  return (
    <Modal open={createServerModal} onClose={handleClose} title="Create a Server">
      {step === 'choose' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-zinc-400">
            Your server is where you and your friends hang out. Make yours and start talking.
          </p>
          <button
            onClick={() => setStep('create')}
            className="btn btn-primary w-full"
          >
            Create My Own
          </button>
          <div className="relative flex items-center gap-2">
            <div className="flex-1 h-px bg-surface-600" />
            <span className="text-xs text-zinc-500">OR</span>
            <div className="flex-1 h-px bg-surface-600" />
          </div>
          <button
            onClick={() => setStep('join')}
            className="btn btn-ghost w-full border border-surface-500"
          >
            Join a Server
          </button>
        </div>
      )}

      {step === 'create' && (
        <div className="flex flex-col gap-4">
          <button onClick={() => setStep('choose')} className="self-start text-xs text-zinc-400 hover:text-white">
            ← Back
          </button>

          {/* Icon upload */}
          <div className="flex justify-center">
            <label className="cursor-pointer group">
              <div className={cn(
                'flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-surface-500 transition-colors group-hover:border-brand-400',
                iconPreview ? 'border-transparent' : '',
              )}>
                {iconPreview ? (
                  <img src={iconPreview} alt="icon" className="h-full w-full rounded-full object-cover" />
                ) : (
                  <span className="text-center text-xs text-zinc-400 group-hover:text-brand-400">
                    Upload Icon
                  </span>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleIconChange} />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Server Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Awesome Server"
              className="vortex-input w-full"
              maxLength={100}
            />
          </div>

          <button
            onClick={() => create()}
            disabled={!name.trim() || isCreating}
            className="btn btn-primary w-full"
          >
            {isCreating ? 'Creating...' : 'Create Server'}
          </button>
        </div>
      )}

      {step === 'join' && (
        <div className="flex flex-col gap-4">
          <button onClick={() => setStep('choose')} className="self-start text-xs text-zinc-400 hover:text-white">
            ← Back
          </button>
          <p className="text-sm text-zinc-400">
            Enter an invite link or code to join an existing server.
          </p>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Invite Link or Code
            </label>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="https://vortex.gg/invite/hTKzmak"
              className="vortex-input w-full"
            />
          </div>
          <button
            onClick={() => join()}
            disabled={!inviteCode.trim() || isJoining}
            className="btn btn-primary w-full"
          >
            {isJoining ? 'Joining...' : 'Join Server'}
          </button>
        </div>
      )}
    </Modal>
  );
}
