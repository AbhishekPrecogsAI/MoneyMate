import { useEffect, useRef, useState } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import PinPad from './PinPad';
import { useSettingsStore } from '../../store/useSettingsStore';
import { verifyPin, hasPin, promptBiometric } from '../../hooks/useBiometric';
import { CONFIG } from '../../constants/config';

export default function LockScreen() {
  const setLocked = useSettingsStore((s) => s.setLocked);
  const biometricEnabled = useSettingsStore(
    (s) => s.settings.biometric_enabled === 'true'
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [hasPinSet, setHasPinSet] = useState(false);
  const triedBiometric = useRef(false);

  useEffect(() => {
    (async () => {
      setHasPinSet(await hasPin());
      if (biometricEnabled && !triedBiometric.current) {
        triedBiometric.current = true;
        const ok = await promptBiometric();
        if (ok) setLocked(false);
      }
    })();
  }, [biometricEnabled, setLocked]);

  useEffect(() => {
    if (pin.length !== 4) return;
    (async () => {
      if (Date.now() < lockUntil) return;
      const ok = await verifyPin(pin);
      if (ok) {
        setLocked(false);
        return;
      }
      const next = attempts + 1;
      setAttempts(next);
      setPin('');
      if (next >= CONFIG.PIN_MAX_ATTEMPTS) {
        const until = Date.now() + CONFIG.PIN_LOCKOUT_SECONDS * 1000;
        setLockUntil(until);
        setAttempts(0);
        setError(`Too many attempts. Wait ${CONFIG.PIN_LOCKOUT_SECONDS}s.`);
      } else {
        setError(`Wrong PIN (${CONFIG.PIN_MAX_ATTEMPTS - next} left)`);
      }
    })();
  }, [pin, attempts, lockUntil, setLocked]);

  const useBio = async () => {
    const ok = await promptBiometric();
    if (ok) setLocked(false);
  };

  if (!hasPinSet && !biometricEnabled) {
    setLocked(false);
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 items-center justify-center px-6">
        <View className="h-20 w-20 items-center justify-center rounded-3xl bg-primary">
          <Ionicons name="lock-closed" size={40} color="#fff" />
        </View>
        <Text className="mt-6 text-2xl font-bold text-ink">MoneyMate</Text>
        <Text className="mt-2 text-sm text-inkLight">Enter PIN to unlock</Text>

        <View className="mt-12 w-full items-center">
          {hasPinSet ? (
            <PinPad
              value={pin}
              onChange={setPin}
              error={error}
              onBiometric={biometricEnabled ? useBio : undefined}
            />
          ) : (
            <Text className="mt-8 text-center text-sm text-inkLight">
              Tap below to unlock with biometric
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
