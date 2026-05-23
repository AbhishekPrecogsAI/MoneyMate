import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'back'];
const REVEAL_MS = 600;

export default function PinPad({ value, onChange, length = 4, error, onBiometric }) {
  const [revealIdx, setRevealIdx] = useState(-1);
  const lastLen = useRef(value.length);
  const timer = useRef(null);

  useEffect(() => {
    if (value.length > lastLen.current) {
      const idx = value.length - 1;
      setRevealIdx(idx);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setRevealIdx(-1), REVEAL_MS);
    } else {
      setRevealIdx(-1);
    }
    lastLen.current = value.length;
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value]);

  const handle = (k) => {
    if (k === 'back') return onChange(value.slice(0, -1));
    if (k === 'bio') return onBiometric?.();
    if (value.length >= length) return;
    onChange((value + k).slice(0, length));
  };

  return (
    <View className="w-full items-center">
      <View className="flex-row gap-4">
        {Array.from({ length }).map((_, i) => {
          const filled = i < value.length;
          const revealing = i === revealIdx;
          const isError = !!error;
          const bg = isError
            ? COLORS.danger
            : revealing
            ? 'transparent'
            : filled
            ? COLORS.primary
            : '#FFFFFF';
          const borderColor = isError
            ? COLORS.danger
            : filled || revealing
            ? COLORS.primary
            : '#D1D5DB';
          return (
            <View
              key={i}
              style={{
                width: 44,
                height: 52,
                borderRadius: 14,
                borderWidth: 2,
                borderColor,
                backgroundColor: bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {revealing ? (
                <Text className="text-2xl font-bold text-primary">{value[i]}</Text>
              ) : filled ? (
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              ) : null}
            </View>
          );
        })}
      </View>
      {error ? (
        <Text className="mt-3 text-sm font-semibold text-danger">{error}</Text>
      ) : null}
      <View className="mt-8 w-full max-w-xs flex-row flex-wrap">
        {KEYS.map((k) => (
          <Pressable
            key={k}
            onPress={() => handle(k)}
            disabled={k === 'bio' && !onBiometric}
            android_ripple={{ color: '#E5E7EB', borderless: true, radius: 40 }}
            className={`h-16 w-1/3 items-center justify-center ${k === 'bio' && !onBiometric ? 'opacity-0' : 'active:opacity-50'}`}
          >
            {k === 'back' ? (
              <Ionicons name="backspace-outline" size={26} color={COLORS.ink} />
            ) : k === 'bio' ? (
              <Ionicons name="finger-print-outline" size={28} color={COLORS.primary} />
            ) : (
              <Text className="text-3xl font-light text-ink">{k}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
