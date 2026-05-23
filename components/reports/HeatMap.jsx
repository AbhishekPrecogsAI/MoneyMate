import { useMemo } from 'react';
import { View, Text } from 'react-native';

const shade = (intensity) => {
  if (intensity === 0) return '#EAEAF2';
  const t = Math.min(1, Math.max(0.15, intensity));
  const r = Math.round(108 + (255 - 108) * (1 - t));
  const g = Math.round(92 + (255 - 92) * (1 - t));
  const b = Math.round(231 + (255 - 231) * (1 - t));
  return `rgb(${r},${g},${b})`;
};

export default function HeatMap({ dailyTotals, days = 70 }) {
  const grid = useMemo(() => {
    const map = new Map((dailyTotals ?? []).map((d) => [d.date, d.total]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayMs = 86400000;
    const cells = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * dayMs);
      const key = d.toISOString().slice(0, 10);
      cells.push({ key, total: map.get(key) ?? 0 });
    }
    const max = Math.max(...cells.map((c) => c.total), 1);
    return cells.map((c) => ({ ...c, intensity: c.total / max }));
  }, [dailyTotals, days]);

  if (!grid.some((c) => c.total > 0)) {
    return (
      <View className="items-center py-6">
        <Text className="text-sm text-muted">No spending data yet</Text>
      </View>
    );
  }

  const rows = 7;
  const cols = Math.ceil(grid.length / rows);
  const columns = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => grid[c * rows + r]).filter(Boolean)
  );

  return (
    <View>
      <View className="flex-row gap-1">
        {columns.map((col, ci) => (
          <View key={ci} className="gap-1">
            {col.map((cell) => (
              <View
                key={cell.key}
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: shade(cell.intensity) }}
              />
            ))}
          </View>
        ))}
      </View>
      <View className="mt-3 flex-row items-center justify-end gap-1">
        <Text className="mr-1 text-[10px] text-muted">Less</Text>
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <View key={v} className="h-3 w-3 rounded-sm" style={{ backgroundColor: shade(v) }} />
        ))}
        <Text className="ml-1 text-[10px] text-muted">More</Text>
      </View>
    </View>
  );
}
