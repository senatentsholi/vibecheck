import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildApiUrl } from './apiClient';
import apiClient from './apiClient';

export const ticketService = {
  buyTicket: async (ticket) => {
    const response = await apiClient.post('/tickets', ticket);
    return response.data.ticket;
  },
  listForUser: async (userId) => {
    const response = await apiClient.get(`/tickets/user/${userId}`);
    return response.data.tickets;
  },
  getDownloadUrl: async (ticketId) => {
    const token = await AsyncStorage.getItem('vibecheck:token');
    return buildApiUrl(`/tickets/${ticketId}/download?token=${encodeURIComponent(token || '')}`);
  },
};
