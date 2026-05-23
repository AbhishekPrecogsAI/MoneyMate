import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../hooks/useCurrency';

export default function BudgetAlert({ alerts }) {
  const { format } = useCurrency();
  if (!alerts?.length) return null;
  return (
    <View className="gap-2">
      {alerts.map((a) => {
        const overspent = a.percent >= 1;
        return (
          <View
            key={a.id}
            className={`flex-row items-center rounded-2xl p-3 ${overspent ? 'bg-danger/10' : 'bg-warning/10'}`}
          >
            <Ionicons
              name="warning"
              size={20}
              color={overspent ? '#FF6B6B' : '#F0A500'}
            />
            <View className="ml-3 flex-1">
              <Text className="text-sm font-semibold text-ink">
                {a.category_name} budget {overspent ? 'exceeded' : 'almost used'}
              </Text>
              <Text className="text-xs text-inkLight">
                {format(a.spent)} of {format(a.amount)} ({Math.round(a.percent * 100)}%)
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
