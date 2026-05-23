import { useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Card from '../../components/common/Card';
import SummaryCard from '../../components/dashboard/SummaryCard';
import DonutChart from '../../components/dashboard/DonutChart';
import RecentTransactions from '../../components/dashboard/RecentTransactions';
import BudgetAlert from '../../components/dashboard/BudgetAlert';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore, currentYYYYMM } from '../../store/useBudgetStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { CONFIG } from '../../constants/config';

const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const monthLabel = () =>
  new Date().toLocaleString(undefined, { month: 'long', year: 'numeric' });

export default function Dashboard() {
  const month = currentYYYYMM();
  const transactions = useTransactionStore((s) => s.transactions);
  const isLoading = useTransactionStore((s) => s.isLoading);
  const loadTransactions = useTransactionStore((s) => s.loadTransactions);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const budgets = useBudgetStore((s) => s.budgets);
  const name = useSettingsStore((s) => s.settings.user_name) || 'there';

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
      loadBudgets();
    }, [loadTransactions, loadBudgets])
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (!t.date?.startsWith(month)) continue;
      if (t.type === 'income') income += t.amount;
      else if (t.type === 'expense') expense += t.amount;
    }
    return { income, expense, savings: income - expense };
  }, [transactions, month]);

  const categoryTotals = useMemo(() => {
    const map = new Map();
    for (const t of transactions) {
      if (!t.date?.startsWith(month) || t.type !== 'expense') continue;
      const key = t.category_id ?? 0;
      const prev = map.get(key) ?? {
        categoryId: key,
        name: t.category_name ?? 'Uncategorized',
        color: t.category_color ?? '#B2BEC3',
        total: 0,
      };
      prev.total += t.amount;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [transactions, month]);

  const alerts = useMemo(() => {
    const out = [];
    for (const b of budgets) {
      const ct = categoryTotals.find((c) => c.categoryId === b.category_id);
      const spent = ct?.total ?? 0;
      const percent = b.amount > 0 ? spent / b.amount : 0;
      if (percent >= CONFIG.BUDGET_ALERT_THRESHOLD) {
        out.push({ ...b, spent, percent });
      }
    }
    return out;
  }, [budgets, categoryTotals]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadTransactions} />}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-sm text-inkLight">{greet()},</Text>
            <Text className="text-2xl font-bold text-ink">{name} 👋</Text>
            <Text className="mt-1 text-xs text-muted">{monthLabel()}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/settings')}
            className="h-10 w-10 items-center justify-center rounded-full bg-card active:opacity-80"
          >
            <Ionicons name="person-outline" size={20} color="#2D3436" />
          </Pressable>
        </View>

        <View className="mt-6 flex-row gap-3">
          <SummaryCard kind="income" label="Income" amount={totals.income} />
          <SummaryCard kind="expense" label="Expense" amount={totals.expense} />
          <SummaryCard kind="savings" label="Saved" amount={totals.savings} />
        </View>

        {alerts.length ? (
          <View className="mt-6">
            <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
              Budget alerts
            </Text>
            <BudgetAlert alerts={alerts} />
          </View>
        ) : null}

        <Card className="mt-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-ink">Where it went</Text>
            <Text className="text-xs text-muted">{monthLabel()}</Text>
          </View>
          <View className="mt-4">
            <DonutChart data={categoryTotals} />
          </View>
        </Card>

        <Card className="mt-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-ink">Recent</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/transactions')}
              className="active:opacity-60"
            >
              <Text className="text-xs font-semibold text-primary">See all</Text>
            </Pressable>
          </View>
          <RecentTransactions transactions={transactions} />
        </Card>
      </ScrollView>

      <Pressable
        onPress={() => router.push('/transaction/add')}
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-primary active:opacity-80"
        style={{
          shadowColor: '#6C5CE7',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}
