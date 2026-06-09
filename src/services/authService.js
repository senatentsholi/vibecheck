import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './apiClient';

async function persistSession(session) {
  await AsyncStorage.setItem('vibecheck:token', session.token);
  await AsyncStorage.setItem('vibecheck:user', JSON.stringify(session.user));
  return session;
}

export const authService = {
  login: async ({ email, password }) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return persistSession(response.data);
  },
  register: async (user) => {
    const response = await apiClient.post('/auth/register', user);
    return persistSession(response.data);
  },
  logout: async () => {
    await AsyncStorage.multiRemove(['vibecheck:token', 'vibecheck:user']);
    return true;
  },
};
