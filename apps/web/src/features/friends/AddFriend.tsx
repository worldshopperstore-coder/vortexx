'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, CheckCircle2 } from 'lucide-react';
import { friendService } from '@/services/friend.service';

export function AddFriend() {
  const qc = useQueryClient();
  const [input, setInput] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const sendMutation = useMutation({
    mutationFn: () => friendService.sendRequest(input.trim()),
    onSuccess: () => {
      setInput('');
      setErrMsg('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
      qc.invalidateQueries({ queryKey: ['friend-requests-sent'] });
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrMsg(msg ?? 'İstek gönderilemedi.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (!input.includes('#')) {
      setErrMsg('Lütfen kullanıcı adını #etiket ile girin (örn: Ahmet#1234)');
      return;
    }
    setErrMsg('');
    sendMutation.mutate();
  };

  return (
    <div className="max-w-lg">
      <h3 className="mb-1 text-base font-semibold text-white">Arkadaş Ekle</h3>
      <p className="mb-4 text-sm text-zinc-400">
        Kullanıcı adı ve etiketi ile arkadaşlık isteği gönderebilirsiniz.
      </p>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="KullanıcıAdı#1234"
          className="vortex-input flex-1"
        />
        <button
          type="submit"
          disabled={sendMutation.isPending || !input.trim()}
          className="btn btn-primary shrink-0 flex items-center gap-1.5"
        >
          <UserPlus size={16} />
          Gönder
        </button>
      </form>

      {errMsg && (
        <p className="mt-2 text-sm text-red-400">{errMsg}</p>
      )}

      {success && (
        <div className="mt-2 flex items-center gap-2 text-sm text-green-400">
          <CheckCircle2 size={16} />
          Arkadaşlık isteği gönderildi!
        </div>
      )}
    </div>
  );
}
