import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import TransactionForm from '../../components/transaction/TransactionForm';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore, currentYYYYMM } from '../../store/useBudgetStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { getCurrencySymbol } from '../../constants/currencies';
import { scheduleBudgetAlert } from '../../lib/notifications';
import { CONFIG } from '../../constants/config';
import * as DB from '../../lib/db';

export default function AddTransaction() {
  const addTransaction = useTransactionStore((s) => s.addTransaction);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const currency = useSettingsStore((s) => s.settings.currency) || 'INR';

  const handleSubmit = async (data) => {
    await addTransaction(data);
    if (data.type === 'expense' && data.category_id) {
      const month = currentYYYYMM();
      const budgets = await DB.getBudgetsByMonth(month);
      const budget = budgets.find((b) => b.category_id === data.category_id);
      if (budget) {
        const spent = await DB.getCategorySpending(data.category_id, month);
        const percent = budget.amount > 0 ? spent / budget.amount : 0;
        if (percent >= CONFIG.BUDGET_ALERT_THRESHOLD) {
          await scheduleBudgetAlert({
            categoryName: budget.category_name,
            percent,
            amount: budget.amount,
            spent,
            currencySymbol: getCurrencySymbol(currency),
          });
        }
      }
    }
    await loadBudgets();
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="flex-row items-center px-5 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-60"
        >
          <Ionicons name="close" size={24} color="#2D3436" />
        </Pressable>
        <Text className="ml-2 text-lg font-bold text-ink">New transaction</Text>
      </View>
      <TransactionForm onSubmit={handleSubmit} submitLabel="Add transaction" />
    </SafeAreaView>
  );
}
