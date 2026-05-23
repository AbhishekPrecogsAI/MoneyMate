import { create } from 'zustand';
import * as DB from '../lib/db';

export const currentYYYYMM = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const useBudgetStore = create((set, get) => ({
  month: currentYYYYMM(),
  budgets: [],
  isLoading: false,

  setMonth: async (yyyymm) => {
    set({ month: yyyymm });
    await get().loadBudgets();
  },

  loadBudgets: async () => {
    set({ isLoading: true });
    try {
      const rows = await DB.getBudgetsByMonth(get().month);
      set({ budgets: rows });
    } finally {
      set({ isLoading: false });
    }
  },

  upsertBudget: async ({ category_id, amount }) => {
    await DB.upsertBudget({ category_id, amount, month: get().month });
    await get().loadBudgets();
  },

  deleteBudget: async (id) => {
    await DB.deleteBudget(id);
    await get().loadBudgets();
  },

  getBudgetWithSpending: (transactions) => {
    const { budgets, month } = get();
    return budgets.map((b) => {
      let spent = 0;
      for (const t of transactions) {
        if (t.type !== 'expense') continue;
        if (t.category_id !== b.category_id) continue;
        if (!t.date?.startsWith(month)) continue;
        spent += t.amount;
      }
      return {
        ...b,
        spent,
        remaining: Math.max(0, b.amount - spent),
        percent: b.amount > 0 ? spent / b.amount : 0,
      };
    });
  },
}));
