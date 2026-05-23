import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';
import { CURRENCIES } from '../../constants/currencies';
import { useSettingsStore } from '../../store/useSettingsStore';

export default function Setup() {
  const setSetting = useSettingsStore((s) => s.setSetting);
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [income, setIncome] = useState('');
  const [showCurrencies, setShowCurrencies] = useState(false);

  const next = async () => {
    await setSetting('user_name', name.trim());
    await setSetting('currency', currency);
    await setSetting('monthly_income', String(Number(income) || 0));
    router.push('/onboarding/security');
  };

  const selected = CURRENCIES.find((c) => c.code === currency);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }} keyboardShouldPersistTaps="handled">
          <Text className="text-sm font-semibold text-primary">Step 2 of 3</Text>
          <Text className="mt-2 text-3xl font-bold text-ink">Let's set you up</Text>
          <Text className="mt-2 text-sm text-inkLight">
            Quick details so we can personalize your experience.
          </Text>

          <View className="mt-8 gap-5">
            <View>
              <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Your name</Text>
              <View className="mt-2 flex-row items-center rounded-2xl bg-card px-4">
                <Ionicons name="person-outline" size={20} color="#6C5CE7" />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Abhishek"
                  placeholderTextColor="#B2BEC3"
                  className="ml-3 flex-1 py-4 text-base text-ink"
                />
              </View>
            </View>

            <View>
              <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Currency</Text>
              <Pressable
                onPress={() => setShowCurrencies((v) => !v)}
                className="mt-2 flex-row items-center justify-between rounded-2xl bg-card px-4 py-4 active:opacity-80"
              >
                <View className="flex-row items-center">
                  <Text className="mr-3 text-xl text-primary">{selected?.symbol}</Text>
                  <Text className="text-base text-ink">{selected?.name} ({selected?.code})</Text>
                </View>
                <Ionicons name={showCurrencies ? 'chevron-up' : 'chevron-down'} size={20} color="#6C5CE7" />
              </Pressable>
              {showCurrencies ? (
                <View className="mt-2 rounded-2xl bg-card overflow-hidden">
                  {CURRENCIES.map((c) => (
                    <Pressable
                      key={c.code}
                      onPress={() => {
                        setCurrency(c.code);
                        setShowCurrencies(false);
                      }}
                      className={`flex-row items-center justify-between px-4 py-3 ${c.code === currency ? 'bg-primary/10' : 'active:bg-bg'}`}
                    >
                      <View className="flex-row items-center">
                        <Text className="mr-3 w-6 text-base text-primary">{c.symbol}</Text>
                        <Text className="text-base text-ink">{c.name}</Text>
                      </View>
                      <Text className="text-xs text-muted">{c.code}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>

            <View>
              <Text className="text-xs font-semibold uppercase tracking-wider text-muted">Monthly income (optional)</Text>
              <View className="mt-2 flex-row items-center rounded-2xl bg-card px-4">
                <Text className="mr-2 text-lg text-primary">{selected?.symbol}</Text>
                <TextInput
                  value={income}
                  onChangeText={(v) => setIncome(v.replace(/[^0-9.]/g, ''))}
                  placeholder="50000"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#B2BEC3"
                  className="flex-1 py-4 text-base text-ink"
                />
              </View>
            </View>
          </View>
        </ScrollView>
        <View className="px-6 pb-6">
          <Button label="Continue" iconRight="arrow-forward" onPress={next} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
