import apiClient from './apiClient';

export const chatService = {
  listConversations: async () => {
    const response = await apiClient.get('/chat');
    return response.data.conversations;
  },
  getRoom: async (eventId, participantId) => {
    const response = await apiClient.get(`/chat/${eventId}`, { params: participantId ? { participantId } : undefined });
    return response.data;
  },
  sendMessage: async (eventId, text, participant) => {
    const response = await apiClient.post(`/chat/${eventId}/messages`, { text, ...participant });
    return response.data.message;
  },
};
