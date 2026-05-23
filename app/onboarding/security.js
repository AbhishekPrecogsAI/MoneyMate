import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';
import PinPad from '../../components/common/PinPad';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useBiometricSupport, savePin, promptBiometric } from '../../hooks/useBiometric';

export default function Security() {
  const [mode, setMode] = useState('choose');
  const [step, setStep] = useState('enter');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const bio = useBiometricSupport();
  const setSetting = useSettingsStore((s) => s.setSetting);

  const completeOnboarding = async () => {
    await setSetting('onboarding_done', 'true');
    router.replace('/(tabs)/dashboard');
  };

  const skip = async () => {
    await setSetting('biometric_enabled', 'false');
    await completeOnboarding();
  };

  const enableBiometric = async () => {
    const ok = await promptBiometric('Enable biometric unlock');
    if (!ok) {
      setError('Biometric setup cancelled');
      return;
    }
    await setSetting('biometric_enabled', 'true');
    await completeOnboarding();
  };

  const onPinChange = (v) => {
    setError(null);
    if (step === 'enter') setPin(v);
    else setConfirm(v);
  };

  const handlePinNext = async () => {
    if (step === 'enter') {
      if (pin.length !== 4) {
        setError('PIN must be 4 digits');
        return;
      }
      setStep('confirm');
      return;
    }
    if (confirm !== pin) {
      setError('PINs do not match');
      setConfirm('');
      return;
    }
    await savePin(pin);
    await setSetting('biometric_enabled', 'false');
    await completeOnboarding();
  };

  if (mode === 'choose') {
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <View className="flex-1 px-6 pt-6">
          <Text className="text-sm font-semibold text-primary">Step 3 of 3</Text>
          <Text className="mt-2 text-3xl font-bold text-ink">Secure your data</Text>
          <Text className="mt-2 text-sm text-inkLight">
            Optional. Keep prying eyes out of your wallet.
          </Text>

          <View className="mt-10 gap-3">
            {bio.ready ? (
              <OptionRow
                icon="finger-print-outline"
                title="Use biometric"
                subtitle="Fastest. Face ID / Fingerprint."
                onPress={enableBiometric}
              />
            ) : null}
            <OptionRow
              icon="keypad-outline"
              title="Set 4-digit PIN"
              subtitle="Works on any device."
              onPress={() => setMode('pin')}
            />
            <OptionRow
              icon="lock-open-outline"
              title="Skip for now"
              subtitle="You can enable this later in Settings."
              onPress={skip}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const current = step === 'enter' ? pin : confirm;
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 pt-6">
        <Text className="text-sm font-semibold text-primary">
          {step === 'enter' ? 'Create PIN' : 'Confirm PIN'}
        </Text>
        <Text className="mt-2 text-3xl font-bold text-ink">
          {step === 'enter' ? 'Pick a 4-digit PIN' : 'Type it again'}
        </Text>

        <View className="mt-12 items-center">
          <PinPad value={current} onChange={onPinChange} error={error} />
        </View>

        <View className="mt-auto mb-2 flex-row gap-3">
          <View className="flex-1">
            <Button
              label="Back"
              variant="secondary"
              onPress={() => {
                if (step === 'confirm') {
                  setStep('enter');
                  setConfirm('');
                  setError(null);
                } else {
                  setMode('choose');
                  setPin('');
                }
              }}
            />
          </View>
          <View className="flex-1">
            <Button
              label={step === 'enter' ? 'Next' : 'Finish'}
              onPress={handlePinNext}
              disabled={current.length !== 4}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function OptionRow({ icon, title, subtitle, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center rounded-3xl bg-card p-4 active:opacity-80"
    >
      <View className="mr-4 h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
        <Ionicons name={icon} size={24} color="#6C5CE7" />
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-ink">{title}</Text>
        <Text className="mt-1 text-xs text-inkLight">{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#B2BEC3" />
    </Pressable>
  );
}
