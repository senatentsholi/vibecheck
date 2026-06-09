import apiClient from './apiClient';
import { Platform } from 'react-native';

export async function registerForPushNotifications() {
  if (Platform.OS === 'web') {
    return null;
  }

  try {
    const Notifications = await import('expo-notifications');

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const currentPermissions = await Notifications.getPermissionsAsync();
    let status = currentPermissions.status;

    if (status !== 'granted') {
      const requestedPermissions = await Notifications.requestPermissionsAsync();
      status = requestedPermissions.status;
    }

    if (status !== 'granted') {
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync().catch(() => null);
    return token?.data || null;
  } catch (error) {
    return null;
  }
}

export const notificationService = {
  list: async () => {
    const response = await apiClient.get('/notifications');
    return response.data.notifications;
  },
  send: async (notification) => {
    const response = await apiClient.post('/notifications', notification);
    return response.data.notification;
  },
};
