import apiClient from './apiClient';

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
