import { Platform } from 'react-native';
import Constants from 'expo-constants';

const inExpoGo =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === 'storeClient';

let Notifications = null;
let AndroidImportance = null;

if (!(inExpoGo && Platform.OS === 'android')) {
  try {
    const mod = require('expo-notifications');
    Notifications = mod;
    AndroidImportance = mod.AndroidImportance;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    Notifications = null;
  }
}

let configured = false;

export const isNotificationsAvailable = () => !!Notifications;

export const ensureNotificationPermissions = async () => {
  if (!Notifications) return false;
  if (configured) return true;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'MoneyMate alerts',
        importance: AndroidImportance?.DEFAULT ?? 3,
      });
    }
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted) {
      configured = true;
      return true;
    }
    const res = await Notifications.requestPermissionsAsync();
    configured = res.granted;
    return res.granted;
  } catch {
    return false;
  }
};

export const scheduleBudgetAlert = async ({
  categoryName,
  percent,
  amount,
  spent,
  currencySymbol = '',
}) => {
  if (!Notifications) return;
  const ok = await ensureNotificationPermissions();
  if (!ok) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title:
          percent >= 1
            ? `🚨 ${categoryName} budget exceeded`
            : `⚠️ ${categoryName} budget ${Math.round(percent * 100)}% used`,
        body: `${currencySymbol}${Math.round(spent)} of ${currencySymbol}${Math.round(amount)} spent this month`,
      },
      trigger: null,
    });
  } catch {
    /* notifications not supported here */
  }
};

export const cancelAllNotifications = async () => {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    /* ignore */
  }
};
