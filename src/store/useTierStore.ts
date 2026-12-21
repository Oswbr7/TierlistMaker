import { create } from 'zustand';
import { DEFAULT_SETTINGS, uid } from '../types';
import type { AppSettings, GameItem, Tier } from '../types';

const SETTINGS_KEY = 'tierlist-maker-settings';

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignorar
  }
  return DEFAULT_SETTINGS;
}

function makeDefaultTiers(): Tier[] {
  const defs: Array<[string, string]> = [
    ['S', '#ff6b6b'],
    ['A', '#ffa94d'],
    ['B', '#ffd43b'],
    ['C', '#69db7c'],
    ['D', '#4dabf7'],
    ['E', '#9775fa'],
  ];
  return defs.map(([label, color]) => ({ id: uid(), label, color, items: [] }));
}

interface TierStore {
  tiers: Tier[];
  backlog: GameItem[];
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  addToBacklog: (item: GameItem) => void;
  removeItem: (id: string) => void;
  addTier: () => void;
  removeTier: (id: string) => void;
  renameTier: (id: string, label: string) => void;
  setTierColor: (id: string, color: string) => void;
  moveTier: (id: string, direction: -1 | 1) => void;
  setTiersAndBacklog: (tiers: Tier[], backlog: GameItem[]) => void;
}

export const useTierStore = create<TierStore>((set) => ({
  tiers: makeDefaultTiers(),
  backlog: [],
  settings: loadSettings(),

  setSettings: (settings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    set({ settings });
  },

  addToBacklog: (item) => set((s) => ({ backlog: [...s.backlog, item] })),

  removeItem: (id) =>
    set((s) => ({
      tiers: s.tiers.map((t) => ({ ...t, items: t.items.filter((i) => i.id !== id) })),
      backlog: s.backlog.filter((i) => i.id !== id),
    })),

  addTier: () =>
    set((s) => ({
      tiers: [
        ...s.tiers,
        { id: uid(), label: `TIER ${s.tiers.length + 1}`, color: '#868e96', items: [] },
      ],
    })),

  removeTier: (id) =>
    set((s) => {
      const tier = s.tiers.find((t) => t.id === id);
      if (!tier) return s;
      return {
        tiers: s.tiers.filter((t) => t.id !== id),
        backlog: [...s.backlog, ...tier.items],
      };
    }),

  renameTier: (id, label) =>
    set((s) => ({
      tiers: s.tiers.map((t) => (t.id === id ? { ...t, label } : t)),
    })),

  setTierColor: (id, color) =>
    set((s) => ({
      tiers: s.tiers.map((t) => (t.id === id ? { ...t, color } : t)),
    })),

  moveTier: (id, direction) =>
    set((s) => {
      const idx = s.tiers.findIndex((t) => t.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= s.tiers.length) return s;
      const tiers = [...s.tiers];
      [tiers[idx], tiers[target]] = [tiers[target], tiers[idx]];
      return { tiers };
    }),

  setTiersAndBacklog: (tiers, backlog) => set({ tiers, backlog }),
}));
