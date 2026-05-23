import { create } from 'zustand';
import * as DB from '../lib/db';

const initialFilters = {
  type: 'all',
  categoryId: null,
  dateRange: null,
  searchQuery: '',
};

export const useTransactionStore = create((set, get) => ({
  transactions: [],
  isLoading: false,
  filters: { ...initialFilters },

  loadTransactions: async () => {
    set({ isLoading: true });
    try {
      const rows = await DB.getAllTransactions();
      set({ transactions: rows });
    } finally {
      set({ isLoading: false });
    }
  },

  addTransaction: async (data) => {
    const id = await DB.insertTransaction(data);
    await get().loadTransactions();
    return id;
  },

  updateTransaction: async (data) => {
    await DB.updateTransaction(data);
    await get().loadTransactions();
  },

  deleteTransaction: async (id) => {
    await DB.deleteTransaction(id);
    await get().loadTransactions();
  },

  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value } })),

  resetFilters: () => set({ filters: { ...initialFilters } }),

  getFilteredTransactions: () => {
    const { transactions, filters } = get();
    return transactions.filter((t) => {
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.categoryId && t.category_id !== filters.categoryId) return false;
      if (filters.dateRange) {
        const { from, to } = filters.dateRange;
        if (from && t.date < from) return false;
        if (to && t.date > to) return false;
      }
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const hay = `${t.note ?? ''} ${t.category_name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },

  getMonthlyTotal: (yyyymm) => {
    const { transactions } = get();
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (!t.date?.startsWith(yyyymm)) continue;
      if (t.type === 'income') income += t.amount;
      else if (t.type === 'expense') expense += t.amount;
    }
    return { income, expense, savings: income - expense };
  },

  getCategoryTotals: (yyyymm) => {
    const { transactions } = get();
    const map = new Map();
    for (const t of transactions) {
      if (!t.date?.startsWith(yyyymm) || t.type !== 'expense') continue;
      const key = t.category_id ?? 0;
      const prev = map.get(key) ?? {
        categoryId: t.category_id,
        name: t.category_name,
        icon: t.category_icon,
        color: t.category_color,
        total: 0,
      };
      prev.total += t.amount;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  },

  getDailyTotals: (from, to) => {
    const { transactions } = get();
    const map = new Map();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      const d = t.date.slice(0, 10);
      if (from && d < from) continue;
      if (to && d > to) continue;
      map.set(d, (map.get(d) ?? 0) + t.amount);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, total]) => ({ date, total }));
  },

  getMonthlyTrend: (months = 6) => {
    const { transactions } = get();
    const now = new Date();
    const buckets = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.push({ month: key, income: 0, expense: 0 });
    }
    const idx = new Map(buckets.map((b, i) => [b.month, i]));
    for (const t of transactions) {
      const m = t.date?.slice(0, 7);
      const i = idx.get(m);
      if (i == null) continue;
      if (t.type === 'income') buckets[i].income += t.amount;
      else if (t.type === 'expense') buckets[i].expense += t.amount;
    }
    return buckets;
  },
}));
