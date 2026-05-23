import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCurrency } from '../../hooks/useCurrency';

export default function TransactionItem({ tx }) {
  const { format } = useCurrency();
  const time = new Date(tx.date).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <Pressable
      onPress={() => router.push(`/transaction/${tx.id}`)}
      className="flex-row items-center bg-card px-4 py-3 active:opacity-70"
    >
      <View
        className="mr-3 h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: (tx.category_color ?? '#B2BEC3') + '20' }}
      >
        <Ionicons
          name={tx.category_icon ?? 'ellipsis-horizontal-outline'}
          size={20}
          color={tx.category_color ?? '#B2BEC3'}
        />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
          {tx.category_name ?? 'Uncategorized'}
        </Text>
        <Text className="mt-0.5 text-xs text-inkLight" numberOfLines={1}>
          {tx.note || time}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className={`text-sm font-bold ${tx.type === 'income' ? 'text-success' : tx.type === 'transfer' ? 'text-info' : 'text-danger'}`}
        >
          {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '⇄ ' : '-'}{format(tx.amount).replace(/^[+\-]/, '')}
        </Text>
        <Text className="mt-0.5 text-[10px] text-muted">{time}</Text>
      </View>
    </Pressable>
  );
}
