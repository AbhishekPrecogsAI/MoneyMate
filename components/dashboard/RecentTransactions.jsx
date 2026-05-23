import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCurrency } from '../../hooks/useCurrency';

export default function RecentTransactions({ transactions }) {
  const { format } = useCurrency();
  if (!transactions?.length) {
    return (
      <View className="items-center py-8">
        <Text className="text-sm text-muted">No transactions yet</Text>
      </View>
    );
  }
  return (
    <View>
      {transactions.slice(0, 5).map((t) => (
        <Pressable
          key={t.id}
          onPress={() => router.push(`/transaction/${t.id}`)}
          className="flex-row items-center py-3 active:opacity-70"
        >
          <View
            className="mr-3 h-11 w-11 items-center justify-center rounded-2xl"
            style={{ backgroundColor: (t.category_color ?? '#B2BEC3') + '20' }}
          >
            <Ionicons
              name={t.category_icon ?? 'ellipsis-horizontal-outline'}
              size={20}
              color={t.category_color ?? '#B2BEC3'}
            />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
              {t.category_name ?? 'Uncategorized'}
            </Text>
            <Text className="mt-0.5 text-xs text-inkLight" numberOfLines={1}>
              {t.note || new Date(t.date).toLocaleDateString()}
            </Text>
          </View>
          <Text
            className={`text-sm font-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}
          >
            {t.type === 'income' ? '+' : '-'}{format(t.amount, { compact: true }).replace(/^[+\-]/, '')}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
