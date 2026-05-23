import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import { CONFIG } from '../constants/config';
import { runAutoBackup } from '../hooks/useAutoBackup';

const TASK_NAME = CONFIG.AUTO_BACKUP_TASK;

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async () => {
    try {
      const did = await runAutoBackup();
      return did
        ? BackgroundFetch.BackgroundFetchResult.NewData
        : BackgroundFetch.BackgroundFetchResult.NoData;
    } catch {
      return BackgroundFetch.BackgroundFetchResult.Failed;
    }
  });
}

export const registerBackgroundSync = async () => {
  try {
    const status = await BackgroundFetch.getStatusAsync();
    if (status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
        status === BackgroundFetch.BackgroundFetchStatus.Denied) {
      return false;
    }
    await BackgroundFetch.registerTaskAsync(TASK_NAME, {
      minimumInterval: CONFIG.BACKUP_INTERVAL_HOURS * 3600,
      stopOnTerminate: false,
      startOnBoot: true,
    });
    return true;
  } catch {
    return false;
  }
};

export const unregisterBackgroundSync = async () => {
  try {
    await BackgroundFetch.unregisterTaskAsync(TASK_NAME);
  } catch {
    /* ignore */
  }
};
