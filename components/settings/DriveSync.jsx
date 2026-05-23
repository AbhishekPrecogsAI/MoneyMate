import { useEffect, useState } from 'react';
import { View, Text, Pressable, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDriveStore } from '../../store/useDriveStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useBudgetStore } from '../../store/useBudgetStore';
import { useCategoryStore } from '../../store/useCategoryStore';
import {
  signOut,
  backupToDrive,
  restoreFromDrive,
  confirmRestore,
  checkBackupExists,
} from '../../lib/googleDrive';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';

const relative = (iso) => {
  if (!iso) return 'Never';
  const diff = (Date.now() - new Date(iso).getTime()) / 60_000;
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${Math.floor(diff)} min ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)} h ago`;
  return new Date(iso).toLocaleDateString();
};

export default function DriveSync() {
  const settings = useSettingsStore((s) => s.settings);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const isSyncing = useDriveStore((s) => s.isSyncing);
  const setSyncing = useDriveStore((s) => s.setSyncing);
  const setLastSynced = useDriveStore((s) => s.setLastSynced);
  const setSyncError = useDriveStore((s) => s.setSyncError);
  const setConnected = useDriveStore((s) => s.setConnected);
  const autoBackup = useDriveStore((s) => s.autoBackupEnabled);
  const setAutoBackup = useDriveStore((s) => s.setAutoBackup);

  const connected = settings.drive_connected === 'true';
  const [backupInfo, setBackupInfo] = useState(null);
  const { signIn, ready: authReady } = useGoogleAuth();

  useEffect(() => {
    setConnected(connected);
    if (connected) {
      checkBackupExists().then(setBackupInfo).catch(() => setBackupInfo(null));
    }
  }, [connected, setConnected]);

  const handleConnect = async () => {
    try {
      setSyncing(true);
      await signIn();
      await setSetting('drive_connected', 'true');
      setConnected(true);
    } catch (e) {
      Alert.alert('Connection failed', e?.message ?? 'Could not connect.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    Alert.alert('Disconnect Drive?', 'Your local data stays. Backups stop syncing.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          await setSetting('drive_connected', 'false');
          setConnected(false);
          setBackupInfo(null);
        },
      },
    ]);
  };

  const handleBackup = async () => {
    try {
      setSyncing(true);
      await backupToDrive();
      const iso = new Date().toISOString();
      await setSetting('last_backup_at', iso);
      setLastSynced(iso);
      const info = await checkBackupExists();
      setBackupInfo(info);
      Alert.alert('Backup complete', 'Your data is safe in Google Drive.');
    } catch (e) {
      setSyncError(e?.message ?? 'Backup failed');
      Alert.alert('Backup failed', e?.message ?? 'Could not back up.');
    } finally {
      setSyncing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setSyncing(true);
      const backup = await restoreFromDrive();
      Alert.alert(
        'Restore backup?',
        `From ${new Date(backup.meta.backupDate).toLocaleString()}\n${backup.meta.totalTransactions} transactions. This will replace local data.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: async () => {
              try {
                setSyncing(true);
                await confirmRestore(backup);
                await Promise.all([
                  useSettingsStore.getState().loadSettings(),
                  useCategoryStore.getState().loadCategories(),
                  useTransactionStore.getState().loadTransactions(),
                  useBudgetStore.getState().loadBudgets(),
                ]);
                Alert.alert('Restored', 'Your data is back. ✨');
                router.replace('/(tabs)/dashboard');
              } catch (e) {
                Alert.alert('Restore failed', e?.message ?? 'Could not restore.');
              } finally {
                setSyncing(false);
              }
            },
          },
        ]
      );
    } catch (e) {
      Alert.alert('Restore failed', e?.message ?? 'Could not restore.');
    } finally {
      setSyncing(false);
    }
  };

  if (!connected) {
    return (
      <Pressable
        onPress={handleConnect}
        disabled={isSyncing}
        className="flex-row items-center rounded-2xl bg-card p-4 active:opacity-80"
      >
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
          <Ionicons name="logo-google" size={22} color="#6C5CE7" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-ink">Connect Google Drive</Text>
          <Text className="mt-0.5 text-xs text-inkLight">
            Automatic encrypted-at-rest backup. Optional.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#B2BEC3" />
      </Pressable>
    );
  }

  return (
    <View className="gap-3">
      <View className="rounded-2xl bg-card p-4">
        <View className="flex-row items-center">
          <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-success/10">
            <Ionicons name="cloud-done" size={22} color="#00B894" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink">Connected to Drive</Text>
            <Text className="mt-0.5 text-xs text-inkLight">
              Last backup: {relative(settings.last_backup_at)}
            </Text>
          </View>
        </View>
        {backupInfo?.exists ? (
          <Text className="mt-2 text-[11px] text-muted">
            Cloud copy: {new Date(backupInfo.modifiedTime).toLocaleString()}
            {backupInfo.size ? ` · ${Math.round(backupInfo.size / 1024)} KB` : ''}
          </Text>
        ) : null}
      </View>

      <View className="flex-row items-center justify-between rounded-2xl bg-card p-4">
        <View>
          <Text className="text-sm font-semibold text-ink">Auto backup</Text>
          <Text className="mt-0.5 text-xs text-inkLight">Daily, when app opens.</Text>
        </View>
        <Switch
          value={autoBackup}
          onValueChange={setAutoBackup}
          trackColor={{ true: '#6C5CE7', false: '#E5E7EB' }}
        />
      </View>

      <View className="flex-row gap-2">
        <Pressable
          onPress={handleBackup}
          disabled={isSyncing}
          className="flex-1 flex-row items-center justify-center rounded-2xl bg-primary py-3 active:opacity-80"
        >
          <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
          <Text className="ml-2 text-sm font-semibold text-white">
            {isSyncing ? 'Syncing…' : 'Backup now'}
          </Text>
        </Pressable>
        <Pressable
          onPress={handleRestore}
          disabled={isSyncing}
          className="flex-1 flex-row items-center justify-center rounded-2xl bg-card py-3 active:opacity-80"
        >
          <Ionicons name="cloud-download-outline" size={18} color="#6C5CE7" />
          <Text className="ml-2 text-sm font-semibold text-primary">Restore</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={handleDisconnect}
        className="items-center py-2 active:opacity-60"
      >
        <Text className="text-xs font-semibold text-danger">Disconnect</Text>
      </Pressable>
    </View>
  );
}
