import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useDriveStore } from '../store/useDriveStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { backupToDrive } from '../lib/googleDrive';
import { CONFIG } from '../constants/config';

export const runAutoBackup = async () => {
  const settings = useSettingsStore.getState().settings;
  const drive = useDriveStore.getState();
  if (settings.drive_connected !== 'true') return false;
  if (!drive.autoBackupEnabled) return false;

  const last = settings.last_backup_at;
  if (last) {
    const hoursSince = (Date.now() - new Date(last).getTime()) / 3_600_000;
    if (hoursSince < CONFIG.BACKUP_INTERVAL_HOURS) return false;
  }

  try {
    useDriveStore.getState().setSyncing(true);
    await backupToDrive();
    const iso = new Date().toISOString();
    await useSettingsStore.getState().setSetting('last_backup_at', iso);
    useDriveStore.getState().setLastSynced(iso);
    return true;
  } catch (e) {
    useDriveStore.getState().setSyncError(e?.message ?? 'Auto backup failed');
    return false;
  } finally {
    useDriveStore.getState().setSyncing(false);
  }
};

export const useAutoBackup = () => {
  const wasBg = useRef(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background' || s === 'inactive') {
        wasBg.current = true;
      } else if (s === 'active' && wasBg.current) {
        wasBg.current = false;
        runAutoBackup();
      }
    });
    return () => sub.remove();
  }, []);
};
