import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { setSetting } from '../../lib/db';

export default function Welcome() {
  const skipOnboarding = async () => {
    await setSetting('onboarding_done', 'true');
    router.replace('/(tabs)/dashboard');
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 items-center justify-center px-8">
        <View className="h-24 w-24 items-center justify-center rounded-3xl bg-primary">
          <Ionicons name="wallet-outline" size={56} color="#fff" />
        </View>
        <Text className="mt-8 text-3xl font-bold text-ink">MoneyMate</Text>
        <Text className="mt-3 text-center text-base text-inkLight">
          Your personal finance companion.{'\n'}
          Track, budget, and grow — offline-first.
        </Text>
      </View>
      <View className="px-6 pb-8">
        <Pressable
          onPress={skipOnboarding}
          className="rounded-2xl bg-primary py-4 active:opacity-80"
        >
          <Text className="text-center text-base font-semibold text-white">
            Get Started
          </Text>
        </Pressable>
        <Text className="mt-3 text-center text-xs text-muted">
          Phase 1 stub — full onboarding lands in Phase 3
        </Text>
      </View>
    </SafeAreaView>
  );
}
