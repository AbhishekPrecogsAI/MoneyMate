import { create } from 'zustand';
import * as DB from '../lib/db';

export const useCategoryStore = create((set, get) => ({
  categories: [],
  isLoading: false,

  loadCategories: async () => {
    set({ isLoading: true });
    try {
      const rows = await DB.getAllCategories();
      set({ categories: rows });
    } finally {
      set({ isLoading: false });
    }
  },

  addCategory: async ({ name, icon, color, type }) => {
    const id = await DB.insertCategory({ name, icon, color, type });
    await get().loadCategories();
    return id;
  },

  deleteCategory: async (id) => {
    await DB.deleteCategory(id);
    await get().loadCategories();
  },

  byId: (id) => get().categories.find((c) => c.id === id) ?? null,

  forType: (type) =>
    get().categories.filter(
      (c) => c.type === type || c.type === 'both'
    ),
}));
