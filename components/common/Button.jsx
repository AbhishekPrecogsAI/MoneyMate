import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const variants = {
  primary: 'bg-primary',
  secondary: 'bg-card border border-border',
  danger: 'bg-danger',
  ghost: 'bg-transparent',
};

const textVariants = {
  primary: 'text-white',
  secondary: 'text-ink',
  danger: 'text-white',
  ghost: 'text-primary',
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  className = '',
  size = 'md',
}) {
  const padding = size === 'sm' ? 'py-2 px-4' : size === 'lg' ? 'py-4 px-6' : 'py-3 px-5';
  const textSize = size === 'sm' ? 'text-sm' : 'text-base';
  return (
    <Pressable
      onPress={loading || disabled ? undefined : onPress}
      className={`${variants[variant]} ${padding} rounded-2xl items-center justify-center flex-row ${disabled ? 'opacity-50' : 'active:opacity-80'} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? '#fff' : '#6C5CE7'} />
      ) : (
        <View className="flex-row items-center">
          {icon ? (
            <Ionicons
              name={icon}
              size={18}
              color={variant === 'primary' || variant === 'danger' ? '#fff' : variant === 'ghost' ? '#6C5CE7' : '#2D3436'}
              style={{ marginRight: 8 }}
            />
          ) : null}
          <Text className={`${textVariants[variant]} ${textSize} font-semibold`}>{label}</Text>
          {iconRight ? (
            <Ionicons
              name={iconRight}
              size={18}
              color={variant === 'primary' || variant === 'danger' ? '#fff' : variant === 'ghost' ? '#6C5CE7' : '#2D3436'}
              style={{ marginLeft: 8 }}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
