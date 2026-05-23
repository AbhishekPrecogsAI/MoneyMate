import { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import Card from '../../components/common/Card';
import BarChart from '../../components/reports/BarChart';
import LineChart from '../../components/reports/LineChart';
import HeatMap from '../../components/reports/HeatMap';
import DonutChart from '../../components/dashboard/DonutChart';
import Button from '../../components/common/Button';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useCurrency } from '../../hooks/useCurrency';
import { exportTransactionsCSV } from '../../lib/exportCSV';
import { exportTransactionsPDF } from '../../lib/exportPDF';

const TIMEFRAMES = [
  { key: 'week', label: 'Week', days: 7 },
  { key: 'month', label: 'Month', days: 30 },
  { key: '3months', label: '3 Months', days: 90 },
  { key: 'year', label: 'Year', days: 365 },
];

export default function Reports() {
  const transactions = useTransactionStore((s) => s.transactions);
  const loadTransactions = useTransactionStore((s) => s.loadTransactions);
  const { format } = useCurrency();
  const [tfIdx, setTfIdx] = useState(1);
  const [showExport, setShowExport] = useState(false);

  useFocusEffect(useCallback(() => { loadTransactions(); }, [loadTransactions]));

  const range = useMemo(() => {
    const to = new Date();
    const from = new Date(to.getTime() - TIMEFRAMES[tfIdx].days * 86400000);
    return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
  }, [tfIdx]);

  const filtered = useMemo(
    () => transactions.filter((t) => t.date.slice(0, 10) >= range.from && t.date.slice(0, 10) <= range.to),
    [transactions, range]
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      if (t.type === 'income') income += t.amount;
      else if (t.type === 'expense') expense += t.amount;
    }
    return { income, expense, savings: income - expense };
  }, [filtered]);

  const daily = useMemo(() => {
    const map = new Map();
    for (const t of filtered) {
      if (t.type !== 'expense') continue;
      const d = t.date.slice(0, 10);
      map.set(d, (map.get(d) ?? 0) + t.amount);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, total]) => ({ date, total }));
  }, [filtered]);

  const categoryData = useMemo(() => {
    const map = new Map();
    for (const t of filtered) {
      if (t.type !== 'expense') continue;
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
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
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
  }, [transactions]);

  const handleExport = async (kind) => {
    setShowExport(false);
    try {
      if (kind === 'csv') {
        await exportTransactionsCSV(filtered);
      } else {
        await exportTransactionsPDF(filtered, { from: range.from, to: range.to, totals });
      }
    } catch (e) {
      Alert.alert('Export failed', e?.message ?? 'Could not export.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="px-5 pt-2 pb-3">
        <Text className="text-2xl font-bold text-ink">Reports</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <View className="flex-row rounded-2xl bg-card p-1">
          {TIMEFRAMES.map((tf, i) => {
            const active = i === tfIdx;
            return (
              <Pressable
                key={tf.key}
                onPress={() => setTfIdx(i)}
                className={`flex-1 rounded-xl py-2 ${active ? 'bg-primary' : ''} active:opacity-80`}
              >
                <Text className={`text-center text-xs font-semibold ${active ? 'text-white' : 'text-inkLight'}`}>
                  {tf.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-5 flex-row gap-3">
          <Card className="flex-1 p-3">
            <Text className="text-[10px] uppercase text-muted">Income</Text>
            <Text className="mt-1 text-base font-bold text-success">{format(totals.income, { compact: true })}</Text>
          </Card>
          <Card className="flex-1 p-3">
            <Text className="text-[10px] uppercase text-muted">Expense</Text>
            <Text className="mt-1 text-base font-bold text-danger">{format(totals.expense, { compact: true })}</Text>
          </Card>
          <Card className="flex-1 p-3">
            <Text className="text-[10px] uppercase text-muted">Savings</Text>
            <Text className={`mt-1 text-base font-bold ${totals.savings >= 0 ? 'text-success' : 'text-danger'}`}>
              {format(totals.savings, { compact: true })}
            </Text>
          </Card>
        </View>

        <Card className="mt-5">
          <Text className="text-base font-semibold text-ink">Daily spending</Text>
          <Text className="text-xs text-muted">Last {TIMEFRAMES[tfIdx].days} days</Text>
          <View className="mt-4">
            <BarChart data={daily.slice(-20)} />
          </View>
        </Card>

        <Card className="mt-5">
          <Text className="text-base font-semibold text-ink">By category</Text>
          <View className="mt-4">
            <DonutChart data={categoryData} />
          </View>
        </Card>

        <Card className="mt-5">
          <Text className="text-base font-semibold text-ink">Trend</Text>
          <Text className="text-xs text-muted">Income vs expense — last 6 months</Text>
          <View className="mt-4">
            <LineChart data={monthlyTrend} />
          </View>
        </Card>

        <Card className="mt-5">
          <Text className="text-base font-semibold text-ink">Activity heat</Text>
          <Text className="text-xs text-muted">Last 70 days, darker = more spending</Text>
          <View className="mt-4">
            <HeatMap dailyTotals={daily} />
          </View>
        </Card>

        <View className="mt-6">
          <Button
            label="Export report"
            icon="share-outline"
            variant="secondary"
            onPress={() => setShowExport(true)}
          />
        </View>
      </ScrollView>

      {showExport ? (
        <Pressable
          onPress={() => setShowExport(false)}
          className="absolute inset-0 items-center justify-end bg-black/40 pb-8"
        >
          <Pressable
            onPress={() => {}}
            className="mx-5 w-[92%] rounded-3xl bg-card p-5"
          >
            <Text className="text-lg font-bold text-ink">Export as</Text>
            <Text className="mt-1 text-xs text-inkLight">
              {filtered.length} transactions in range
            </Text>
            <View className="mt-4 gap-2">
              <Pressable
                onPress={() => handleExport('csv')}
                className="flex-row items-center rounded-2xl bg-bg p-4 active:opacity-70"
              >
                <Ionicons name="document-text-outline" size={22} color="#6C5CE7" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-semibold text-ink">CSV</Text>
                  <Text className="text-xs text-inkLight">Open in Sheets, Excel, etc.</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => handleExport('pdf')}
                className="flex-row items-center rounded-2xl bg-bg p-4 active:opacity-70"
              >
                <Ionicons name="document-outline" size={22} color="#6C5CE7" />
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-semibold text-ink">PDF</Text>
                  <Text className="text-xs text-inkLight">Printable report with summary.</Text>
                </View>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}
