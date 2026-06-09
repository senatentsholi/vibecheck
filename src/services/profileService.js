import apiClient from './apiClient';

export const profileService = {
  getMe: async () => {
    const response = await apiClient.get('/me');
    return response.data.user;
  },
  updateMe: async (profile) => {
    const response = await apiClient.put('/me', profile);
    return response.data.user;
  },
};
