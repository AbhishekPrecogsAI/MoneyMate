import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '../../components/common/Button';
import { useBudgetStore } from '../../store/useBudgetStore';
import { useCategoryStore } from '../../store/useCategoryStore';
import { useCurrency } from '../../hooks/useCurrency';

export default function SetBudget() {
  const { categoryId } = useLocalSearchParams();
  const numericId = Number(categoryId);
  const month = useBudgetStore((s) => s.month);
  const budgets = useBudgetStore((s) => s.budgets);
  const upsertBudget = useBudgetStore((s) => s.upsertBudget);
  const deleteBudget = useBudgetStore((s) => s.deleteBudget);
  const categories = useCategoryStore((s) => s.categories);
  const { symbol } = useCurrency();
  const [amount, setAmount] = useState('');

  const category = categories.find((c) => c.id === numericId);
  const existing = budgets.find((b) => b.category_id === numericId);

  useEffect(() => {
    if (existing) setAmount(String(existing.amount));
  }, [existing]);

  const save = async () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      Alert.alert('Invalid amount', 'Enter a budget amount greater than zero.');
      return;
    }
    await upsertBudget({ category_id: numericId, amount: num });
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert('Delete budget?', `Remove ${category?.name} budget for this month?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBudget(existing.id);
          router.back();
        },
      },
    ]);
  };

  if (!category) {
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Category not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="flex-row items-center px-5 py-2">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-60"
        >
          <Ionicons name="close" size={24} color="#2D3436" />
        </Pressable>
        <Text className="ml-2 text-lg font-bold text-ink">
          {existing ? 'Edit budget' : 'Set budget'}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <View className="flex-1 px-6 pt-4">
          <View className="items-center">
            <View
              className="h-16 w-16 items-center justify-center rounded-3xl"
              style={{ backgroundColor: category.color + '20' }}
            >
              <Ionicons name={category.icon} size={28} color={category.color} />
            </View>
            <Text className="mt-4 text-xl font-bold text-ink">{category.name}</Text>
            <Text className="mt-1 text-xs text-inkLight">
              Budget for{' '}
              {new Date(`${month}-01`).toLocaleString(undefined, { month: 'long', year: 'numeric' })}
            </Text>
          </View>

          <View className="mt-10 items-center">
            <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Amount</Text>
            <View className="mt-2 flex-row items-baseline">
              <Text className="mr-2 text-3xl font-light text-inkLight">{symbol}</Text>
              <TextInput
                value={amount}
                onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#B2BEC3"
                autoFocus
                className="min-w-[120px] text-center text-5xl font-bold text-ink"
              />
            </View>
          </View>

          <View className="mt-auto pb-8">
            <Button label={existing ? 'Update budget' : 'Set budget'} onPress={save} />
            {existing ? (
              <Pressable
                onPress={remove}
                className="mt-3 flex-row items-center justify-center py-3 active:opacity-60"
              >
                <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                <Text className="ml-2 text-sm font-semibold text-danger">Delete this budget</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
