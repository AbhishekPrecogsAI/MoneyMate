import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

export default function EmptyState({ icon = 'document-outline', title, subtitle, action }) {
  return (
    <View className="flex-1 items-center justify-center p-8">
      <View className="h-20 w-20 items-center justify-center rounded-full bg-card">
        <Ionicons name={icon} size={36} color={COLORS.muted} />
      </View>
      <Text className="mt-5 text-lg font-semibold text-ink">{title}</Text>
      {subtitle ? (
        <Text className="mt-2 text-center text-sm text-inkLight">{subtitle}</Text>
      ) : null}
      {action ? <View className="mt-6 w-full">{action}</View> : null}
    </View>
  );
}
