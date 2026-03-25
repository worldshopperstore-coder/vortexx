'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useAppearanceStore, ACCENT_COLORS } from '@/stores/appearance.store';

const FONT_SIZES = [12, 14, 16, 18, 20] as const;

export function AppearanceSection() {
  const { messageDisplay, fontSize, accentColorIndex, setMessageDisplay, setFontSize, setAccentColor } =
    useAppearanceStore();

  // Apply font size to root
  useEffect(() => {
    document.documentElement.style.setProperty('--chat-font-size', `${fontSize}px`);
  }, [fontSize]);

  // Apply accent color CSS variable
  useEffect(() => {
    const color = ACCENT_COLORS[accentColorIndex]?.value;
    if (color) {
      document.documentElement.style.setProperty('--color-brand', color);
    }
  }, [accentColorIndex]);

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-white">Görünüm</h2>

      {/* Message display */}
      <section className="mb-8">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Mesaj Gösterim Modu
        </h3>
        <div className="flex gap-3">
          {(['cozy', 'compact'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setMessageDisplay(mode)}
              className={cn(
                'flex-1 rounded-xl border-2 py-4 text-sm font-medium transition-colors',
                messageDisplay === mode
                  ? 'border-brand-500 bg-brand-500/15 text-white'
                  : 'border-surface-600 bg-surface-800 text-zinc-400 hover:border-surface-500',
              )}
            >
              {mode === 'cozy' ? '🛋️ Geniş' : '📋 Kompakt'}
              <p className="mt-1 text-xs font-normal opacity-70">
                {mode === 'cozy' ? 'Avatarlar gösterilir' : 'Daha sık mesaj'}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Font size */}
      <section className="mb-8">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Mesaj Yazı Boyutu
        </h3>
        <p className="mb-3 text-xs text-zinc-500">Önizleme: <span style={{ fontSize }}>Merhaba, dünya!</span></p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-500">Küçük</span>
          <input
            type="range"
            min={12}
            max={20}
            step={2}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value) as typeof fontSize)}
            className="flex-1 accent-brand-500"
          />
          <span className="text-xs text-zinc-500">Büyük</span>
          <span className="w-8 text-right text-sm text-white">{fontSize}px</span>
        </div>
      </section>

      {/* Accent color */}
      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Vurgu Rengi
        </h3>
        <div className="flex gap-3 flex-wrap">
          {ACCENT_COLORS.map((color, i) => (
            <button
              key={color.name}
              onClick={() => setAccentColor(i)}
              title={color.name}
              className={cn(
                'h-9 w-9 rounded-full transition-transform hover:scale-110',
                accentColorIndex === i && 'ring-2 ring-white ring-offset-2 ring-offset-surface-900',
              )}
              style={{ background: `hsl(${color.value})` }}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Seçili: <span className="text-white">{ACCENT_COLORS[accentColorIndex]?.name}</span>
        </p>
      </section>
    </div>
  );
}
