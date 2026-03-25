import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type MessageDisplay = 'cozy' | 'compact';
type FontSize = 12 | 14 | 16 | 18 | 20;

const ACCENT_COLORS = [
  { name: 'Vortex', value: '250 90% 65%' },
  { name: 'Teal', value: '175 80% 45%' },
  { name: 'Green', value: '142 70% 45%' },
  { name: 'Rose', value: '354 80% 55%' },
  { name: 'Orange', value: '25 90% 55%' },
  { name: 'Gold', value: '43 90% 55%' },
];

interface AppearanceState {
  messageDisplay: MessageDisplay;
  fontSize: FontSize;
  accentColorIndex: number;
  setMessageDisplay: (mode: MessageDisplay) => void;
  setFontSize: (size: FontSize) => void;
  setAccentColor: (index: number) => void;
}

export { ACCENT_COLORS };

export const useAppearanceStore = create<AppearanceState>()(
  persist(
    (set) => ({
      messageDisplay: 'cozy',
      fontSize: 16,
      accentColorIndex: 0,
      setMessageDisplay: (mode) => set({ messageDisplay: mode }),
      setFontSize: (size) => set({ fontSize: size }),
      setAccentColor: (index) => set({ accentColorIndex: index }),
    }),
    { name: 'vortex-appearance' },
  ),
);
