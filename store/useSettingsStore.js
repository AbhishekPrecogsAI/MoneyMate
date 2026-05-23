import { create } from 'zustand';
import * as DB from '../lib/db';

export const useSettingsStore = create((set, get) => ({
  settings: {},
  isLoading: false,
  locked: false,

  loadSettings: async () => {
    set({ isLoading: true });
    try {
      const s = await DB.getAllSettings();
      set({ settings: s });
    } finally {
      set({ isLoading: false });
    }
  },

  setSetting: async (key, value) => {
    await DB.setSetting(key, value);
    set((s) => ({ settings: { ...s.settings, [key]: String(value) } }));
  },

  get: (key, fallback = null) => get().settings[key] ?? fallback,

  setLocked: (locked) => set({ locked }),
}));
