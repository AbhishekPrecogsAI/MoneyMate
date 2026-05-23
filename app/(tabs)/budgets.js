import { useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import BudgetCard from '../../components/budget/BudgetCard';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import { useBudgetStore } from '../../store/useBudgetStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useCategoryStore } from '../../store/useCategoryStore';

const shiftMonth = (yyyymm, delta) => {
  const [y, m] = yyyymm.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const monthDisplay = (yyyymm) => {
  const [y, m] = yyyymm.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' });
};

export default function Budgets() {
  const month = useBudgetStore((s) => s.month);
  const setMonth = useBudgetStore((s) => s.setMonth);
  const budgets = useBudgetStore((s) => s.budgets);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const transactions = useTransactionStore((s) => s.transactions);
  const categories = useCategoryStore((s) => s.categories);

  useFocusEffect(useCallback(() => { loadBudgets(); }, [loadBudgets]));

  const withSpending = useMemo(() => {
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
  }, [budgets, transactions, month]);

  const unsetCategories = useMemo(() => {
    const have = new Set(budgets.map((b) => b.category_id));
    return categories.filter(
      (c) => (c.type === 'expense' || c.type === 'both') && !have.has(c.id)
    );
  }, [categories, budgets]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="px-5 pt-2 pb-3">
        <Text className="text-2xl font-bold text-ink">Budgets</Text>
        <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-card px-4 py-2">
          <Pressable onPress={() => setMonth(shiftMonth(month, -1))} className="p-2 active:opacity-60">
            <Ionicons name="chevron-back" size={20} color="#6C5CE7" />
          </Pressable>
          <Text className="text-sm font-semibold text-ink">{monthDisplay(month)}</Text>
          <Pressable onPress={() => setMonth(shiftMonth(month, 1))} className="p-2 active:opacity-60">
            <Ionicons name="chevron-forward" size={20} color="#6C5CE7" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {withSpending.length === 0 ? (
          <EmptyState
            icon="pie-chart-outline"
            title="No budgets set"
            subtitle={`Pick a category to set its budget for ${monthDisplay(month)}.`}
          />
        ) : (
          <View className="gap-3">
            {withSpending.map((b) => (
              <BudgetCard
                key={b.id}
                budget={b}
                onPress={() => router.push(`/budget/set?categoryId=${b.category_id}`)}
              />
            ))}
          </View>
        )}

        {unsetCategories.length > 0 ? (
          <View className="mt-6">
            <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
              No budget yet
            </Text>
            <View className="gap-2">
              {unsetCategories.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/budget/set?categoryId=${c.id}`)}
                  className="flex-row items-center rounded-2xl bg-card p-3 active:opacity-80"
                >
                  <View
                    className="mr-3 h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: c.color + '20' }}
                  >
                    <Ionicons name={c.icon} size={18} color={c.color} />
                  </View>
                  <Text className="flex-1 text-sm font-semibold text-ink">{c.name}</Text>
                  <View className="rounded-full bg-primary/10 px-3 py-1">
                    <Text className="text-[11px] font-bold text-primary">+ Set</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
