import { Alert, Linking, Share, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../../components/EmptyState';
import TicketCard from '../../components/TicketCard';
import colors from '../../constants/colors';
import { useEvents } from '../../context/EventContext';
import { ticketService } from '../../services/ticketService';

export default function TicketsScreen() {
  const { tickets, events } = useEvents();

  const downloadTicket = async (ticket, event) => {
    try {
      const url = await ticketService.getDownloadUrl(ticket.id);
      await Linking.openURL(url);
    } catch (error) {
      await Share.share({
        message: [
          'VibeCheck ticket',
          `Event: ${event?.title || ticket.eventTitle}`,
          `Date: ${ticket.eventDate || event?.date || ''}`,
          `Location: ${ticket.eventVenue || event?.venue || ''}`,
          `Guest: ${ticket.userName || 'Guest'}`,
          `Ticket ID: ${ticket.code}`,
          `Status: ${ticket.status}`,
        ].join('\n'),
      }).catch(() => Alert.alert('Download failed', 'Please try again.'));
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Your tickets</Text>
      {tickets.length ? tickets.map((ticket) => {
        const event = events.find((item) => item.id === ticket.eventId);
        return (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            event={event}
            onDownload={() => downloadTicket(ticket, event)}
          />
        );
      }) : <EmptyState icon="ticket-confirmation" title="No tickets yet" body="Tickets you buy will appear here as digital cards." />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 14,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
});
