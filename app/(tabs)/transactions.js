import { useCallback, useMemo, useState } from 'react';
import { View, Text, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import TransactionItem from '../../components/transaction/TransactionItem';
import FilterBar from '../../components/transaction/FilterBar';
import EmptyState from '../../components/common/EmptyState';
import { useTransactionStore } from '../../store/useTransactionStore';

const SORTS = ['Newest', 'Oldest', 'Amount ↑', 'Amount ↓'];

const dayKey = (iso) => iso.slice(0, 10);

const sectionLabel = (key) => {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (key === today) return 'Today';
  if (key === yesterday) return 'Yesterday';
  return new Date(key).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function Transactions() {
  const transactions = useTransactionStore((s) => s.transactions);
  const loadTransactions = useTransactionStore((s) => s.loadTransactions);
  const filters = useTransactionStore((s) => s.filters);
  const setFilter = useTransactionStore((s) => s.setFilter);
  const [sortIdx, setSortIdx] = useState(0);

  useFocusEffect(useCallback(() => { loadTransactions(); }, [loadTransactions]));

  const sections = useMemo(() => {
    let arr = transactions.filter((t) => {
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const hay = `${t.note ?? ''} ${t.category_name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    arr = [...arr].sort((a, b) => {
      switch (sortIdx) {
        case 1: return a.date < b.date ? -1 : 1;
        case 2: return a.amount - b.amount;
        case 3: return b.amount - a.amount;
        default: return a.date < b.date ? 1 : -1;
      }
    });
    const groups = new Map();
    for (const t of arr) {
      const k = dayKey(t.date);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(t);
    }
    return Array.from(groups.entries()).map(([title, data]) => ({ title, data }));
  }, [transactions, filters, sortIdx]);

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="px-5 pt-2 pb-3">
        <Text className="text-2xl font-bold text-ink">Activity</Text>
      </View>
      <View className="px-5 pb-3">
        <FilterBar
          search={filters.searchQuery}
          onSearch={(v) => setFilter('searchQuery', v)}
          type={filters.type}
          onType={(v) => setFilter('type', v)}
          sort={SORTS[sortIdx]}
          onSort={() => setSortIdx((i) => (i + 1) % SORTS.length)}
        />
      </View>

      {sections.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="Nothing yet"
          subtitle="Tap the + on the dashboard to add your first transaction."
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderSectionHeader={({ section }) => (
            <View className="bg-bg px-5 pb-2 pt-3">
              <Text className="text-xs font-semibold uppercase tracking-wider text-muted">
                {sectionLabel(section.title)}
              </Text>
            </View>
          )}
          renderItem={({ item, index, section }) => (
            <View
              className={`mx-5 ${index === 0 ? 'rounded-t-3xl' : ''} ${index === section.data.length - 1 ? 'rounded-b-3xl' : ''} overflow-hidden ${index < section.data.length - 1 ? 'border-b border-border' : ''}`}
            >
              <TransactionItem tx={item} />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
