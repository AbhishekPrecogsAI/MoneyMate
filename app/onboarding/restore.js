import { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Button from '../../components/common/Button';
import {
  restoreFromDrive,
  confirmRestore,
} from '../../lib/googleDrive';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useCategoryStore } from '../../store/useCategoryStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore } from '../../store/useBudgetStore';

export default function Restore() {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const { signIn } = useGoogleAuth();

  const connectAndPreview = async () => {
    try {
      setBusy(true);
      await signIn();
      const backup = await restoreFromDrive();
      setPreview(backup);
    } catch (e) {
      Alert.alert('Restore failed', e?.message ?? 'Could not connect.');
    } finally {
      setBusy(false);
    }
  };

  const confirmAndApply = async () => {
    if (!preview) return;
    try {
      setBusy(true);
      await confirmRestore(preview);
      await Promise.all([
        useSettingsStore.getState().loadSettings(),
        useCategoryStore.getState().loadCategories(),
        useTransactionStore.getState().loadTransactions(),
        useBudgetStore.getState().loadBudgets(),
      ]);
      await setSetting('onboarding_done', 'true');
      router.replace('/onboarding/security');
    } catch (e) {
      Alert.alert('Restore failed', e?.message ?? 'Could not apply backup.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 pt-8">
        <Pressable onPress={() => router.back()} className="-ml-2 self-start p-2 active:opacity-60">
          <Ionicons name="chevron-back" size={24} color="#2D3436" />
        </Pressable>

        <View className="mt-4 items-center">
          <View className="h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
            <Ionicons name="cloud-download-outline" size={40} color="#6C5CE7" />
          </View>
          <Text className="mt-5 text-center text-2xl font-bold text-ink">
            {preview ? 'Backup found!' : 'Welcome back?'}
          </Text>
          {!preview ? (
            <Text className="mt-2 px-4 text-center text-sm text-inkLight">
              Restore from your previous MoneyMate backup, or start fresh.
            </Text>
          ) : null}
        </View>

        {preview ? (
          <View className="mt-8 rounded-3xl bg-card p-5">
            <Row icon="calendar-outline" label="Backup date">
              {new Date(preview.meta.backupDate).toLocaleString()}
            </Row>
            <Row icon="receipt-outline" label="Transactions">
              {preview.meta.totalTransactions}
            </Row>
            <Row icon="pie-chart-outline" label="Budgets">
              {preview.data.budgets?.length ?? 0}
            </Row>
            <Row icon="grid-outline" label="Categories">
              {preview.data.categories?.length ?? 0}
            </Row>
            <Row icon="information-circle-outline" label="App version">
              {preview.meta.appVersion}
            </Row>
          </View>
        ) : null}

        <View className="mt-auto pb-6">
          {busy ? (
            <View className="items-center py-4">
              <ActivityIndicator color="#6C5CE7" />
              <Text className="mt-2 text-xs text-muted">Talking to Drive…</Text>
            </View>
          ) : preview ? (
            <View className="gap-3">
              <Button label="Restore this backup" icon="checkmark" onPress={confirmAndApply} />
              <Button
                label="Start fresh instead"
                variant="secondary"
                onPress={() => router.replace('/onboarding/setup')}
              />
            </View>
          ) : (
            <View className="gap-3">
              <Button
                label="Restore from Google Drive"
                icon="logo-google"
                onPress={connectAndPreview}
              />
              <Button
                label="Start fresh"
                variant="secondary"
                onPress={() => router.replace('/onboarding/setup')}
              />
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

function Row({ icon, label, children }) {
  return (
    <View className="flex-row items-center py-1.5">
      <Ionicons name={icon} size={16} color="#6C5CE7" />
      <Text className="ml-3 flex-1 text-sm text-inkLight">{label}</Text>
      <Text className="text-sm font-semibold text-ink">{children}</Text>
    </View>
  );
}
