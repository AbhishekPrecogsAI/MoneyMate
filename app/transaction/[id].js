import { useEffect, useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import TransactionForm from '../../components/transaction/TransactionForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore } from '../../store/useBudgetStore';
import * as DB from '../../lib/db';

export default function EditTransaction() {
  const { id } = useLocalSearchParams();
  const numericId = Number(id);
  const updateTransaction = useTransactionStore((s) => s.updateTransaction);
  const deleteTransaction = useTransactionStore((s) => s.deleteTransaction);
  const loadBudgets = useBudgetStore((s) => s.loadBudgets);
  const [tx, setTx] = useState(null);

  useEffect(() => {
    (async () => setTx(await DB.getTransactionById(numericId)))();
  }, [numericId]);

  const handleSubmit = async (data) => {
    await updateTransaction({ ...data, id: numericId });
    await loadBudgets();
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete transaction?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(numericId);
          await loadBudgets();
          router.back();
        },
      },
    ]);
  };

  if (!tx) return <LoadingSpinner />;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="flex-row items-center px-5 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-60"
        >
          <Ionicons name="chevron-back" size={24} color="#2D3436" />
        </Pressable>
        <Text className="ml-2 text-lg font-bold text-ink">Edit transaction</Text>
      </View>
      <TransactionForm
        initial={tx}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        submitLabel="Save changes"
      />
    </SafeAreaView>
  );
}
