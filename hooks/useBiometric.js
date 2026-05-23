import { useEffect, useState } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const PIN_KEY = 'moneymate_pin_hash';

export const hashPin = async (pin) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `moneymate:${pin}`);

export const savePin = async (pin) => {
  const hash = await hashPin(pin);
  await SecureStore.setItemAsync(PIN_KEY, hash);
};

export const verifyPin = async (pin) => {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  if (!stored) return false;
  const hash = await hashPin(pin);
  return stored === hash;
};

export const hasPin = async () => {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return !!stored;
};

export const clearPin = async () => {
  await SecureStore.deleteItemAsync(PIN_KEY);
};

export const useBiometricSupport = () => {
  const [supported, setSupported] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [types, setTypes] = useState([]);

  useEffect(() => {
    (async () => {
      const [hw, en, tl] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      setSupported(hw);
      setEnrolled(en);
      setTypes(tl);
    })();
  }, []);

  return { supported, enrolled, types, ready: supported && enrolled };
};

export const promptBiometric = async (reason = 'Unlock MoneyMate') => {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: reason,
    fallbackLabel: 'Use PIN',
    cancelLabel: 'Cancel',
  });
  return result.success;
};
