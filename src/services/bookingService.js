import apiClient from './apiClient';

export const bookingService = {
  reserveTable: async (booking) => {
    const response = await apiClient.post('/bookings', booking);
    return response.data.booking;
  },
  listForUser: async (userId) => {
    const response = await apiClient.get(`/bookings/user/${userId}`);
    return response.data.bookings;
  },
};
