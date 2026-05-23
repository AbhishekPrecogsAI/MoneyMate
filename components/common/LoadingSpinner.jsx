import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function LoadingSpinner({ inline = false }) {
  if (inline) return <ActivityIndicator color={COLORS.primary} />;
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}
