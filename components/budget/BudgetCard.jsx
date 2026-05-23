import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../hooks/useCurrency';
import { BUDGET_PROGRESS_COLOR } from '../../constants/colors';

export default function BudgetCard({ budget, onPress }) {
  const { format } = useCurrency();
  const percent = Math.min(1, budget.percent);
  const barColor = BUDGET_PROGRESS_COLOR(budget.percent);
  const over = budget.percent >= 1;

  return (
    <Pressable
      onPress={onPress}
      className="rounded-3xl bg-card p-4 active:opacity-80"
    >
      <View className="flex-row items-center">
        <View
          className="mr-3 h-11 w-11 items-center justify-center rounded-2xl"
          style={{ backgroundColor: budget.category_color + '20' }}
        >
          <Ionicons name={budget.category_icon} size={20} color={budget.category_color} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-ink">{budget.category_name}</Text>
          <Text className="mt-0.5 text-xs text-inkLight">
            {format(budget.spent)} of {format(budget.amount)}
          </Text>
        </View>
        {over ? (
          <View className="rounded-full bg-danger/10 px-2 py-1">
            <Text className="text-[10px] font-bold text-danger">OVER</Text>
          </View>
        ) : null}
      </View>
      <View className="mt-4 h-2 overflow-hidden rounded-full bg-bg">
        <View
          className="h-full rounded-full"
          style={{ width: `${percent * 100}%`, backgroundColor: barColor }}
        />
      </View>
      <View className="mt-2 flex-row items-center justify-between">
        <Text className="text-[11px] font-medium text-inkLight">
          {Math.round(budget.percent * 100)}% used
        </Text>
        <Text className="text-[11px] font-medium text-inkLight">
          {budget.percent >= 1 ? 'Over budget' : `${format(budget.remaining)} left`}
        </Text>
      </View>
    </Pressable>
  );
}
