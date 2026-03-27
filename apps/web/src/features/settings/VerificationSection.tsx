'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck, Clock, CheckCircle2, XCircle, AlertTriangle, Send } from 'lucide-react';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';

interface VerificationRequest {
  id: string;
  type: string;
  status: string;
  reason: string;
  reviewNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  PENDING: { label: 'Beklemede', icon: Clock, className: 'text-yellow-400 bg-yellow-500/10' },
  APPROVED: { label: 'Onaylandı', icon: CheckCircle2, className: 'text-green-400 bg-green-500/10' },
  DENIED: { label: 'Reddedildi', icon: XCircle, className: 'text-red-400 bg-red-500/10' },
  WITHDRAWN: { label: 'Geri Çekildi', icon: AlertTriangle, className: 'text-zinc-400 bg-zinc-500/10' },
};

const TYPE_LABELS: Record<string, string> = {
  USER: 'Kullanıcı Doğrulaması',
  CREATOR: 'İçerik Üretici Doğrulaması',
};

export function VerificationSection() {
  const user = useAuthStore((s) => s.user);
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('USER');
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isVerified = user?.isVerified ?? false;
  const hasPendingRequest = requests.some(r => r.status === 'PENDING');

  useEffect(() => {
    api.get('/users/@me/verification')
      .then(({ data }) => setRequests(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (reason.trim().length < 10) {
      setError('Başvuru sebebi en az 10 karakter olmalıdır.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/users/@me/verification', {
        type,
        reason: reason.trim(),
        evidence: evidence.trim() || undefined,
      });
      setRequests([data, ...requests]);
      setShowForm(false);
      setReason('');
      setEvidence('');
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Bir hata oluştu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (id: string) => {
    try {
      await api.delete(`/users/@me/verification/${id}`);
      setRequests(requests.map(r => r.id === id ? { ...r, status: 'WITHDRAWN' } : r));
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse mt-8">
        <div className="h-4 w-48 rounded bg-surface-700" />
        <div className="h-24 w-full rounded bg-surface-700" />
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center gap-2">
        <ShieldCheck size={18} className="text-brand-400" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Hesap Doğrulama
        </h3>
      </div>

      {isVerified ? (
        <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-green-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-400">Hesabınız doğrulanmış</p>
            <p className="text-xs text-zinc-500 mt-0.5">Profilinizde doğrulama rozeti gösteriliyor.</p>
          </div>
        </div>
      ) : (
        <>
          {!showForm && !hasPendingRequest && (
            <div className="rounded-xl bg-surface-800 border border-surface-700/50 p-4">
              <p className="text-sm text-zinc-300 mb-3">
                Hesabınızı doğrulayarak profilinizde mavi rozet alabilirsiniz.
                Topluluk yöneticileri, içerik üreticileri ve tanınmış kişiler başvuru yapabilir.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary flex items-center gap-1.5 text-sm"
              >
                <ShieldCheck size={14} />
                Doğrulama Başvurusu Yap
              </button>
            </div>
          )}

          {showForm && (
            <div className="rounded-xl bg-surface-800 border border-surface-700/50 p-4 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Doğrulama Türü
                </label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="vortex-input w-full">
                  <option value="USER">Kullanıcı Doğrulaması</option>
                  <option value="CREATOR">İçerik Üretici Doğrulaması</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Başvuru Sebebi
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="vortex-input w-full resize-none"
                  rows={3}
                  maxLength={1000}
                  placeholder="Neden doğrulanmak istiyorsunuz? Topluluğunuz, içerikleriniz veya kimliğiniz hakkında bilgi verin."
                />
                <p className="text-xs text-zinc-500 text-right">{reason.length}/1000</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Kanıt (Opsiyonel)
                </label>
                <textarea
                  value={evidence}
                  onChange={(e) => setEvidence(e.target.value)}
                  className="vortex-input w-full resize-none"
                  rows={2}
                  maxLength={2000}
                  placeholder="Sosyal medya bağlantıları, web sitesi, basın linkleri vb."
                />
              </div>

              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn btn-primary flex items-center gap-1.5 text-sm"
                >
                  <Send size={14} />
                  {submitting ? 'Gönderiliyor…' : 'Başvuruyu Gönder'}
                </button>
                <button
                  onClick={() => { setShowForm(false); setError(''); }}
                  className="btn text-sm"
                >
                  İptal
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Past requests */}
      {requests.length > 0 && (
        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Başvuru Geçmişi</p>
          {requests.map((req) => {
            const cfg = STATUS_CONFIG[req.status] ?? STATUS_CONFIG.PENDING;
            const Icon = cfg.icon;
            return (
              <div key={req.id} className="rounded-lg bg-surface-800 border border-surface-700/50 p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-zinc-300">
                    {TYPE_LABELS[req.type] ?? req.type}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cfg.className}`}>
                    <Icon size={12} />
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mb-1">
                  {new Date(req.createdAt).toLocaleDateString('tr-TR', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </p>
                <p className="text-xs text-zinc-400 line-clamp-2">{req.reason}</p>
                {req.reviewNotes && (
                  <p className="text-xs text-zinc-500 mt-1 italic">Not: {req.reviewNotes}</p>
                )}
                {req.status === 'PENDING' && (
                  <button
                    onClick={() => handleWithdraw(req.id)}
                    className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors"
                  >
                    Başvuruyu Geri Çek
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
