import { View, Text } from 'react-native';
import { BarChart as GiftedBarChart } from 'react-native-gifted-charts';
import { COLORS } from '../../constants/colors';

export default function BarChart({ data }) {
  if (!data?.length) {
    return (
      <View className="items-center py-10">
        <Text className="text-sm text-muted">No data in this range</Text>
      </View>
    );
  }
  const max = Math.max(...data.map((d) => d.total), 1);
  const chartData = data.map((d) => ({
    value: d.total,
    label: d.date.slice(8),
    frontColor: COLORS.primary,
    spacing: 4,
  }));
  return (
    <GiftedBarChart
      data={chartData}
      barWidth={Math.max(8, 200 / data.length)}
      noOfSections={3}
      maxValue={max * 1.1}
      yAxisThickness={0}
      xAxisThickness={0}
      yAxisTextStyle={{ color: COLORS.muted, fontSize: 10 }}
      xAxisLabelTextStyle={{ color: COLORS.muted, fontSize: 9 }}
      hideRules
      isAnimated
    />
  );
}
