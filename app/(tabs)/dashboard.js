import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllCategories, getAllSettings } from '../../lib/db';

export default function Dashboard() {
  const [categoryCount, setCategoryCount] = useState(0);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    (async () => {
      const [cats, s] = await Promise.all([getAllCategories(), getAllSettings()]);
      setCategoryCount(cats.length);
      setSettings(s);
    })();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text className="text-2xl font-bold text-ink">Dashboard</Text>
        <Text className="mt-1 text-sm text-inkLight">Phase 1 foundation check</Text>

        <View className="mt-6 rounded-2xl bg-card p-5">
          <Text className="text-xs font-semibold uppercase tracking-wider text-muted">
            Foundation Status
          </Text>
          <View className="mt-3 gap-2">
            <Row label="Default categories seeded" value={String(categoryCount)} />
            <Row label="Currency" value={settings.currency ?? '-'} />
            <Row label="Onboarding done" value={settings.onboarding_done ?? '-'} />
            <Row label="Drive connected" value={settings.drive_connected ?? '-'} />
          </View>
        </View>

        <Text className="mt-6 text-xs text-muted">
          Real dashboard arrives in Phase 4.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-sm text-inkLight">{label}</Text>
      <Text className="text-sm font-semibold text-ink">{value}</Text>
    </View>
  );
}
