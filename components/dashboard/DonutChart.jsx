import { View, Text } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { COLORS } from '../../constants/colors';
import { useCurrency } from '../../hooks/useCurrency';

export default function DonutChart({ data, totalLabel = 'Spent' }) {
  const { format } = useCurrency();
  const total = data.reduce((sum, d) => sum + d.total, 0);
  const chartData = data.map((d) => ({
    value: d.total,
    color: d.color,
    text: d.name,
  }));

  if (chartData.length === 0) {
    return (
      <View className="items-center py-8">
        <Text className="text-sm text-muted">No spending yet this month</Text>
      </View>
    );
  }

  return (
    <View className="items-center">
      <PieChart
        donut
        innerRadius={60}
        radius={90}
        data={chartData}
        innerCircleColor={COLORS.card}
        centerLabelComponent={() => (
          <View className="items-center">
            <Text className="text-xs text-muted">{totalLabel}</Text>
            <Text className="text-base font-bold text-ink">
              {format(total, { compact: true })}
            </Text>
          </View>
        )}
      />
      <View className="mt-5 w-full flex-row flex-wrap">
        {data.slice(0, 6).map((d) => (
          <View key={d.categoryId} className="w-1/2 flex-row items-center py-1">
            <View className="mr-2 h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
            <Text className="flex-1 text-xs text-ink" numberOfLines={1}>{d.name}</Text>
            <Text className="text-xs font-semibold text-inkLight">
              {total ? Math.round((d.total / total) * 100) : 0}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
