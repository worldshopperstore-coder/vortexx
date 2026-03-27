'use client';

import { useState, useEffect } from 'react';
import { Zap, TrendingUp, Users, Crown, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { premiumService, IBoostInventory } from '@/services/premium.service';
import { usePremiumStore } from '@/stores/premium.store';
import toast from 'react-hot-toast';

interface BoostUser {
  id: string;
  username: string;
  displayName: string;
  avatarKey: string | null;
}

interface ServerBoost {
  id: string;
  userId: string;
  serverId: string;
  startedAt: string;
  endsAt: string;
  user: BoostUser;
}

const BOOST_LEVEL_INFO = [
  { level: 0, min: 0, label: 'Level 0', perks: ['96 kbps ses', '8 MB dosya yükleme'] },
  { level: 1, min: 2, label: 'Level 1', perks: ['+50 emoji slotu', '128 kbps ses', '8 MB dosya yükleme'] },
  { level: 2, min: 7, label: 'Level 2', perks: ['+100 emoji slotu', '256 kbps ses', '50 MB dosya yükleme', 'Sunucu banner'] },
  { level: 3, min: 14, label: 'Level 3', perks: ['+250 emoji slotu', '384 kbps ses', '100 MB dosya yükleme', 'Sunucu banner', 'Vanity URL'] },
];

interface ServerBoostTabProps {
  serverId: string;
  boostCount: number;
  boostLevel: number;
}

export function ServerBoostTab({ serverId, boostCount, boostLevel }: ServerBoostTabProps) {
  const [boosters, setBoosters] = useState<ServerBoost[]>([]);
  const [loading, setLoading] = useState(true);
  const [boosting, setBoosting] = useState(false);
  const { boostInventory, fetchBoosts } = usePremiumStore();

  useEffect(() => {
    fetchBoosts();
    premiumService.getServerBoosts(serverId)
      .then((b) => setBoosters(b))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [serverId, fetchBoosts]);

  const availableBoosts = (boostInventory?.totalBoosts ?? 0) - (boostInventory?.usedBoosts ?? 0);

  const handleBoost = async () => {
    if (boosting || availableBoosts <= 0) return;
    setBoosting(true);
    try {
      await premiumService.boostServer(serverId);
      toast.success('Sunucu boost edildi!');
      // Refresh boosters
      const updated = await premiumService.getServerBoosts(serverId);
      setBoosters(updated);
      fetchBoosts();
    } catch {
      toast.error('Boost işlemi başarısız oldu');
    } finally {
      setBoosting(false);
    }
  };

  const handleUnboost = async () => {
    setBoosting(true);
    try {
      await premiumService.unboostServer(serverId);
      toast.success('Boost kaldırıldı');
      const updated = await premiumService.getServerBoosts(serverId);
      setBoosters(updated);
      fetchBoosts();
    } catch {
      toast.error('İşlem başarısız');
    } finally {
      setBoosting(false);
    }
  };

  const handleBuyBoosts = async () => {
    try {
      const result = await premiumService.purchaseExtraBoosts(2);
      if (result?.url) window.location.href = result.url;
    } catch {
      toast.error('Satın alma başarısız');
    }
  };

  const currentLevel = BOOST_LEVEL_INFO[boostLevel] ?? BOOST_LEVEL_INFO[0];
  const nextLevel = boostLevel < 3 ? BOOST_LEVEL_INFO[boostLevel + 1] : null;
  const boostsToNext = nextLevel ? nextLevel.min - boostCount : 0;
  const progress = nextLevel
    ? ((boostCount - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100
    : 100;

  return (
    <div className="space-y-6">
      {/* Boost Level Overview */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500">
            <Zap size={24} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Sunucu Boost {currentLevel.label}</h3>
            <p className="text-sm text-zinc-400">{boostCount} boost aktif</p>
          </div>
        </div>

        {/* Progress bar */}
        {nextLevel && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-zinc-400 mb-1">
              <span>{currentLevel.label}</span>
              <span>{nextLevel.label} ({boostsToNext} boost daha)</span>
            </div>
            <div className="h-3 w-full rounded-full bg-surface-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Current perks */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Aktif Avantajlar</p>
          <ul className="space-y-1">
            {currentLevel.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-2 text-sm text-zinc-300">
                <Crown size={12} className="text-pink-400" />
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Boost Actions */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <TrendingUp size={16} className="text-pink-400" />
          Boost İşlemleri
        </h4>

        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-lg bg-surface-700 px-4 py-2 text-center">
            <p className="text-2xl font-bold text-pink-400">{availableBoosts}</p>
            <p className="text-[10px] text-zinc-500 uppercase">Kullanılabilir</p>
          </div>
          <div className="rounded-lg bg-surface-700 px-4 py-2 text-center">
            <p className="text-2xl font-bold text-white">{boostInventory?.totalBoosts ?? 0}</p>
            <p className="text-[10px] text-zinc-500 uppercase">Toplam</p>
          </div>
          <div className="rounded-lg bg-surface-700 px-4 py-2 text-center">
            <p className="text-2xl font-bold text-zinc-400">{boostInventory?.usedBoosts ?? 0}</p>
            <p className="text-[10px] text-zinc-500 uppercase">Kullanılan</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleBoost}
            disabled={boosting || availableBoosts <= 0}
            className={cn(
              'flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all',
              availableBoosts > 0
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:shadow-lg hover:shadow-pink-500/25'
                : 'bg-surface-700 text-zinc-500 cursor-not-allowed',
            )}
          >
            <Zap size={14} className="inline mr-1" />
            {boosting ? 'İşleniyor...' : 'Bu Sunucuyu Boost Et'}
          </button>
          <button
            onClick={handleBuyBoosts}
            className="rounded-xl border border-surface-500 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-surface-700 transition-colors"
          >
            <ShoppingCart size={14} className="inline mr-1" />
            Boost Satın Al
          </button>
        </div>

        {/* Unboost option */}
        {boosters.some((b) => b.userId === boostInventory?.userId) && (
          <button
            onClick={handleUnboost}
            disabled={boosting}
            className="mt-2 w-full text-xs text-zinc-500 hover:text-red-400 transition-colors"
          >
            Bu sunucudaki boost&apos;ları kaldır
          </button>
        )}
      </section>

      {/* Boosters list */}
      <section className="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Users size={16} className="text-pink-400" />
          Boost Edenler ({boosters.length})
        </h4>

        {loading ? (
          <div className="flex justify-center py-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
          </div>
        ) : boosters.length === 0 ? (
          <p className="text-sm text-zinc-500 text-center py-4">Henüz kimse boost etmemiş</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {boosters.map((boost) => (
              <div key={boost.id} className="flex items-center gap-3 rounded-lg bg-surface-700 px-3 py-2">
                <div className="h-8 w-8 rounded-full bg-surface-600 flex items-center justify-center text-xs font-bold text-zinc-400">
                  {boost.user.displayName?.charAt(0).toUpperCase() ?? '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{boost.user.displayName}</p>
                  <p className="text-[10px] text-zinc-500">
                    {new Date(boost.endsAt).toLocaleDateString('tr-TR')} tarihine kadar
                  </p>
                </div>
                <Zap size={14} className="text-pink-400" />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
