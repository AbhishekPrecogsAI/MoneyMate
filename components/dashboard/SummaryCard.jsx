import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../hooks/useCurrency';

const styles = {
  income: { icon: 'arrow-down-circle', color: '#00B894', bg: 'bg-success/10' },
  expense: { icon: 'arrow-up-circle', color: '#FF6B6B', bg: 'bg-danger/10' },
  savings: { icon: 'wallet', color: '#6C5CE7', bg: 'bg-primary/10' },
};

export default function SummaryCard({ kind, label, amount }) {
  const { format } = useCurrency();
  const s = styles[kind] ?? styles.savings;
  return (
    <View className={`flex-1 rounded-3xl p-4 ${s.bg}`}>
      <View className="flex-row items-center justify-between">
        <Ionicons name={s.icon} size={22} color={s.color} />
      </View>
      <Text className="mt-3 text-xs font-medium uppercase tracking-wider text-inkLight">
        {label}
      </Text>
      <Text className="mt-1 text-lg font-bold text-ink" numberOfLines={1}>
        {format(amount, { compact: true })}
      </Text>
    </View>
  );
}
