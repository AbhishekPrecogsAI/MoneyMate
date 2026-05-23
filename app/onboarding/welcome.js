import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';

const FEATURES = [
  { icon: 'wallet-outline', label: 'Track every rupee', detail: 'Income, expense, transfers — all offline.' },
  { icon: 'pie-chart-outline', label: 'Budget by category', detail: 'See where money goes, get smart alerts.' },
  { icon: 'cloud-upload-outline', label: 'Backup to Google Drive', detail: 'Survives reinstalls — your data, your control.' },
];

export default function Welcome() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 pt-8">
        <View className="items-center">
          <View className="h-20 w-20 items-center justify-center rounded-3xl bg-primary">
            <Ionicons name="wallet" size={44} color="#fff" />
          </View>
          <Text className="mt-5 text-3xl font-bold text-ink">MoneyMate</Text>
          <Text className="mt-2 text-center text-base text-inkLight">
            Your private finance companion.
          </Text>
        </View>

        <View className="mt-12 gap-5">
          {FEATURES.map((f) => (
            <View key={f.label} className="flex-row items-start">
              <View className="mr-4 h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
                <Ionicons name={f.icon} size={22} color="#6C5CE7" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-ink">{f.label}</Text>
                <Text className="mt-1 text-sm text-inkLight">{f.detail}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="px-6 pb-8">
        <Button
          label="Get Started"
          iconRight="arrow-forward"
          onPress={() => router.push('/onboarding/setup')}
        />
        <Button
          label="I had this before — restore"
          icon="cloud-download-outline"
          variant="ghost"
          onPress={() => router.push('/onboarding/restore')}
          className="mt-2"
        />
        <View className="mt-2 items-center">
          <Text className="text-xs text-muted">100% offline. Sync only if you want.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
