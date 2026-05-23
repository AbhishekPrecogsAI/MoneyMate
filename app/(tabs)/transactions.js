import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Transactions() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-lg font-semibold text-ink">Transactions</Text>
        <Text className="mt-2 text-sm text-muted">Coming in Phase 4</Text>
      </View>
    </SafeAreaView>
  );
}
