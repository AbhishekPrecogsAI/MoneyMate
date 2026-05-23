import { useRef, useState } from 'react';
import { View, Text, FlatList, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';
import { useSettingsStore } from '../../store/useSettingsStore';

const STEPS = [
  {
    icon: 'add-circle-outline',
    accent: '#6C5CE7',
    bg: '#6C5CE715',
    title: 'Log money in seconds',
    body: 'Tap the + on your dashboard to add income or expense. Pick a category, add a note, attach a receipt — done.',
  },
  {
    icon: 'pie-chart-outline',
    accent: '#F0A500',
    bg: '#F0A50015',
    title: 'Budget without stress',
    body: 'Set monthly budgets per category. Get gentle alerts at 80%, before things slip. Stay in control.',
  },
  {
    icon: 'bar-chart-outline',
    accent: '#00B894',
    bg: '#00B89415',
    title: 'See where it goes',
    body: 'Daily, monthly, and trend charts. Export to CSV or PDF anytime. Your data, your story.',
  },
  {
    icon: 'cloud-done-outline',
    accent: '#45B7D1',
    bg: '#45B7D115',
    title: 'Optional Drive backup',
    body: 'Connect Google Drive once and your data follows you across phones. 100% optional — everything works offline.',
  },
];

export default function Tour() {
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const setSetting = useSettingsStore((s) => s.setSetting);

  const finish = async () => {
    await setSetting('tour_done', 'true');
    router.replace('/(tabs)/dashboard');
  };

  const next = () => {
    if (index < STEPS.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      finish();
    }
  };

  const onMomentumEnd = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(i);
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-6 pt-2">
        <Text className="text-xs font-semibold text-muted">
          {index + 1} / {STEPS.length}
        </Text>
        <Pressable onPress={finish} className="p-2 active:opacity-60">
          <Text className="text-sm font-semibold text-inkLight">Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={STEPS}
        keyExtractor={(s) => s.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item }) => (
          <View style={{ width }} className="items-center px-8">
            <View
              className="mt-12 h-32 w-32 items-center justify-center rounded-full"
              style={{ backgroundColor: item.bg }}
            >
              <Ionicons name={item.icon} size={64} color={item.accent} />
            </View>
            <Text className="mt-10 text-center text-2xl font-bold text-ink">
              {item.title}
            </Text>
            <Text className="mt-3 text-center text-base leading-6 text-inkLight">
              {item.body}
            </Text>
          </View>
        )}
      />

      <View className="px-6 pb-8">
        <View className="mb-6 flex-row items-center justify-center gap-2">
          {STEPS.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full ${i === index ? 'w-6 bg-primary' : 'w-2 bg-border'}`}
            />
          ))}
        </View>
        <Button
          label={index === STEPS.length - 1 ? "Let's go" : 'Next'}
          iconRight={index === STEPS.length - 1 ? 'sparkles-outline' : 'arrow-forward'}
          onPress={next}
        />
      </View>
    </SafeAreaView>
  );
}
