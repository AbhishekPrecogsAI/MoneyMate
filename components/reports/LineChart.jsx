import { View, Text } from 'react-native';
import { LineChart as GiftedLineChart } from 'react-native-gifted-charts';
import { COLORS } from '../../constants/colors';

export default function LineChart({ data }) {
  if (!data?.length) return null;
  const expense = data.map((d) => ({ value: d.expense, label: d.month.slice(5) }));
  const income = data.map((d) => ({ value: d.income }));
  const max = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);
  return (
    <View>
      <View className="mb-2 flex-row items-center justify-end gap-4">
        <Legend color={COLORS.success} label="Income" />
        <Legend color={COLORS.danger} label="Expense" />
      </View>
      <GiftedLineChart
        data={expense}
        data2={income}
        color1={COLORS.danger}
        color2={COLORS.success}
        thickness={3}
        curved
        hideDataPoints={false}
        dataPointsColor1={COLORS.danger}
        dataPointsColor2={COLORS.success}
        maxValue={max * 1.15}
        yAxisThickness={0}
        xAxisThickness={0}
        yAxisTextStyle={{ color: COLORS.muted, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: COLORS.muted, fontSize: 10 }}
        noOfSections={3}
        hideRules
        spacing={48}
        initialSpacing={20}
        endSpacing={20}
      />
    </View>
  );
}

function Legend({ color, label }) {
  return (
    <View className="flex-row items-center">
      <View className="mr-1.5 h-2 w-4 rounded-full" style={{ backgroundColor: color }} />
      <Text className="text-xs text-inkLight">{label}</Text>
    </View>
  );
}
