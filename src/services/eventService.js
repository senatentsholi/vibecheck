import apiClient from './apiClient';

export const eventService = {
  list: async (params) => {
    const response = await apiClient.get('/events', { params });
    return response.data.events;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/events/${id}`);
    return response.data.event;
  },
  create: async (event) => {
    const response = await apiClient.post('/events', event);
    return response.data.event;
  },
  update: async (id, event) => {
    const response = await apiClient.put(`/events/${id}`, event);
    return response.data.event;
  },
  remove: async (id) => {
    const response = await apiClient.delete(`/events/${id}`);
    return response.data;
  },
};
