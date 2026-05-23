import '../global.css';
import { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, Text, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDB } from '../lib/db';
import { COLORS } from '../constants/colors';
import { useTransactionStore } from '../store/useTransactionStore';
import { useBudgetStore } from '../store/useBudgetStore';
import { useCategoryStore } from '../store/useCategoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import LockScreen from '../components/common/LockScreen';
import { hasPin } from '../hooks/useBiometric';
import { useAutoBackup, runAutoBackup } from '../hooks/useAutoBackup';
import { registerBackgroundSync } from '../lib/backgroundSync';
import { ensureNotificationPermissions } from '../lib/notifications';
import ErrorBoundary from '../components/common/ErrorBoundary';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const locked = useSettingsStore((s) => s.locked);
  const setLocked = useSettingsStore((s) => s.setLocked);
  const wasBackground = useRef(false);

  useAutoBackup();

  useEffect(() => {
    (async () => {
      try {
        await initDB();
        await Promise.all([
          useSettingsStore.getState().loadSettings(),
          useCategoryStore.getState().loadCategories(),
          useTransactionStore.getState().loadTransactions(),
          useBudgetStore.getState().loadBudgets(),
        ]);
        const { settings } = useSettingsStore.getState();
        const bioOn = settings.biometric_enabled === 'true';
        const pinOn = await hasPin();
        if (bioOn || pinOn) setLocked(true);
        setReady(true);
        ensureNotificationPermissions().catch(() => {});
        if (settings.drive_connected === 'true') {
          registerBackgroundSync().catch(() => {});
          runAutoBackup().catch(() => {});
        }
      } catch (e) {
        setError(e?.message ?? 'Failed to start app');
      }
    })();
  }, [setLocked]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (s) => {
      if (s === 'background' || s === 'inactive') {
        wasBackground.current = true;
      } else if (s === 'active' && wasBackground.current) {
        wasBackground.current = false;
        const { settings } = useSettingsStore.getState();
        const bioOn = settings.biometric_enabled === 'true';
        const pinOn = await hasPin();
        if (bioOn || pinOn) setLocked(true);
      }
    });
    return () => sub.remove();
  }, [setLocked]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-bg px-6">
        <Text className="text-danger text-base font-semibold">Startup error</Text>
        <Text className="text-ink mt-2 text-center">{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <ErrorBoundary>
          {locked ? <LockScreen /> : <Stack screenOptions={{ headerShown: false }} />}
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
