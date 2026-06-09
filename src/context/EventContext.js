import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { categories } from '../constants/categories';
import { bookingService } from '../services/bookingService';
import { eventService } from '../services/eventService';
import { notificationService } from '../services/notificationService';
import { ticketService } from '../services/ticketService';
import { money } from '../utils/helpers';
import { useAuth } from './AuthContext';

const EventContext = createContext(null);

export function EventProvider({ children }) {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    if (!user?.id) {
      setEvents([]);
      setNotifications([]);
      setTickets([]);
      return undefined;
    }

    const refreshEvents = () => {
      eventService
        .list()
        .then((remoteEvents) => {
          setEvents(remoteEvents);
        })
        .catch(() => setEvents((current) => current));
    };

    const refreshUserData = () => {
      notificationService
        .list()
        .then((remoteNotifications) => {
          setNotifications(remoteNotifications);
        })
        .catch(() => {});

      ticketService
        .listForUser(user.id)
        .then((remoteTickets) => {
          setTickets(remoteTickets);
        })
        .catch(() => {});
    };

    refreshEvents();
    refreshUserData();
    const timer = setInterval(refreshUserData, 5000);
    return () => clearInterval(timer);
  }, [user?.id]);

  const value = useMemo(
    () => ({
      events,
      categories,
      notifications,
      tickets,
      addTicket: async (eventId, tier) => {
        const event = events.find((item) => item.id === eventId);
        const selectedTier = tier || event?.tiers?.[0] || { name: 'General', price: 0 };
        const ticket = await ticketService.buyTicket({
          eventId,
          tierName: selectedTier.name,
          price: selectedTier.price,
        });
        setTickets((current) => [ticket, ...current.filter((item) => item.id !== ticket.id)]);
        setNotifications((current) => [
          {
            id: `ticket-${ticket.id}`,
            title: 'Ticket bought successfully',
            body: `${ticket.eventTitle || event?.title || 'Event'} ${ticket.tierName || selectedTier.name} - ${money(ticket.price ?? selectedTier.price)}`,
            status: ticket.status || 'confirmed',
            type: 'ticket-confirmed',
            read: false,
            ticketId: ticket.id,
          },
          ...current,
        ]);
        return ticket;
      },
      reserveTable: (eventId) => bookingService.reserveTable({ eventId, guests: 2, tableType: 'Standard' }),
      markAllRead: () => setNotifications((current) => current.map((item) => ({ ...item, read: true }))),
      createEvent: async (event) => {
        const nextEvent = await eventService.create(event);
        setEvents((current) => [nextEvent, ...current]);
        return nextEvent;
      },
      updateEvent: async (eventId, updates) => {
        const nextEvent = await eventService.update(eventId, updates);
        setEvents((current) => current.map((event) => (event.id === eventId ? nextEvent : event)));
        return nextEvent;
      },
      deleteEvent: async (eventId) => {
        await eventService.remove(eventId);
        setEvents((current) => current.filter((event) => event.id !== eventId));
      },
    }),
    [events, notifications, tickets],
  );

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

export const useEvents = () => useContext(EventContext);
