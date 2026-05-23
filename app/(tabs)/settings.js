import { View, Text, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setSetting, clearAllData } from '../../lib/db';
import { router } from 'expo-router';

export default function Settings() {
  const resetOnboarding = async () => {
    await setSetting('onboarding_done', 'false');
    router.replace('/');
  };

  const wipeData = async () => {
    Alert.alert('Clear all data?', 'This will erase transactions, budgets, and settings.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Wipe',
        style: 'destructive',
        onPress: async () => {
          await clearAllData();
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 p-6">
        <Text className="text-2xl font-bold text-ink">Settings</Text>
        <Text className="mt-1 text-sm text-inkLight">Phase 1 dev controls</Text>

        <Pressable
          onPress={resetOnboarding}
          className="mt-6 rounded-2xl bg-card p-4 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-ink">Reset onboarding flag</Text>
          <Text className="mt-1 text-xs text-inkLight">
            Sends you back to the welcome screen.
          </Text>
        </Pressable>

        <Pressable
          onPress={wipeData}
          className="mt-3 rounded-2xl bg-card p-4 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-danger">Clear all data</Text>
          <Text className="mt-1 text-xs text-inkLight">
            Drops everything and re-seeds defaults.
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
