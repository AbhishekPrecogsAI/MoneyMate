import { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'back'];

export default function PinPad({ value, onChange, length = 4, error, onBiometric }) {
  const handle = (k) => {
    if (k === 'back') return onChange(value.slice(0, -1));
    if (k === 'bio') return onBiometric?.();
    if (value.length >= length) return;
    onChange((value + k).slice(0, length));
  };

  const dots = useMemo(
    () =>
      Array.from({ length }).map((_, i) => (
        <View
          key={i}
          className={`h-4 w-4 rounded-full ${i < value.length ? 'bg-primary' : 'bg-border'} ${error ? 'bg-danger' : ''}`}
        />
      )),
    [value.length, length, error]
  );

  return (
    <View className="w-full items-center">
      <View className="flex-row gap-4">{dots}</View>
      {error ? (
        <Text className="mt-3 text-sm text-danger">{error}</Text>
      ) : null}
      <View className="mt-8 w-full max-w-xs flex-row flex-wrap">
        {KEYS.map((k) => (
          <Pressable
            key={k}
            onPress={() => handle(k)}
            disabled={k === 'bio' && !onBiometric}
            className={`h-16 w-1/3 items-center justify-center ${k === 'bio' && !onBiometric ? 'opacity-0' : 'active:opacity-50'}`}
          >
            {k === 'back' ? (
              <Ionicons name="backspace-outline" size={26} color={COLORS.ink} />
            ) : k === 'bio' ? (
              <Ionicons name="finger-print-outline" size={28} color={COLORS.primary} />
            ) : (
              <Text className="text-2xl font-light text-ink">{k}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
