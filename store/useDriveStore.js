import { create } from 'zustand';

export const useDriveStore = create((set) => ({
  isConnected: false,
  isSyncing: false,
  lastSyncedAt: null,
  syncError: null,
  autoBackupEnabled: true,

  setConnected: (isConnected) => set({ isConnected }),
  setSyncing: (isSyncing) => set({ isSyncing }),
  setLastSynced: (lastSyncedAt) => set({ lastSyncedAt, syncError: null }),
  setSyncError: (syncError) => set({ syncError, isSyncing: false }),
  setAutoBackup: (autoBackupEnabled) => set({ autoBackupEnabled }),
  toggleAutoBackup: () =>
    set((s) => ({ autoBackupEnabled: !s.autoBackupEnabled })),
}));
