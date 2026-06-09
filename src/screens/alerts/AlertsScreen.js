import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../../components/EmptyState';
import TicketCard from '../../components/TicketCard';
import colors from '../../constants/colors';
import { useEvents } from '../../context/EventContext';
import { ticketService } from '../../services/ticketService';
import { getAlertStatusMeta } from '../../utils/uiMeta';

export default function AlertsScreen() {
  const { notifications, markAllRead, tickets, events } = useEvents();

  const downloadTicket = async (ticket) => {
    try {
      const url = await ticketService.getDownloadUrl(ticket.id);
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Download failed', 'Please open the ticket from your ticket history.');
    }
  };

  const items = [
    ...tickets.map((ticket) => ({
      id: ticket.id,
      title: ticket.status === 'pending' ? 'Pending ticket' : ticket.status === 'failed' ? 'Ticket failed' : 'Ticket confirmed',
      body: `${ticket.eventTitle || events.find((event) => event.id === ticket.eventId)?.title || 'Event'} - ${ticket.code}`,
      status: ticket.status,
      read: false,
      ticket,
    })),
    ...notifications,
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Alerts</Text>
        <Pressable onPress={markAllRead}>
          <Text style={styles.link}>Mark all read</Text>
        </Pressable>
      </View>

      {items.length ? items.map((item) => {
        const alert = getAlertStatusMeta(item.status || item.type || 'general');
        const event = item.ticket ? events.find((entry) => entry.id === item.ticket.eventId) : null;
        return (
          <View key={item.id} style={styles.alertGroup}>
            <View style={[styles.alert, !item.read && styles.unread]}>
              <View style={[styles.iconWrap, { backgroundColor: `${alert.color}22` }]}>
                <MaterialCommunityIcons name={alert.icon} size={19} color={alert.color} />
                {item.ticket ? <MaterialCommunityIcons name="ticket-confirmation" size={14} color={alert.color} /> : null}
              </View>
              <View style={styles.copy}>
                <Text style={styles.alertTitle}>{item.title}</Text>
                <Text style={styles.body}>{item.body}</Text>
              </View>
            </View>
            {item.ticket ? (
              <TicketCard ticket={item.ticket} event={event} compact onDownload={() => downloadTicket(item.ticket)} />
            ) : null}
          </View>
        );
      }) : (
        <EmptyState icon="bell-outline" title="Nothing new" body="Ticket updates and organizer replies will appear here." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  link: {
    color: colors.secondary,
    fontWeight: '900',
  },
  alertGroup: {
    gap: 8,
  },
  alert: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 14,
  },
  unread: {
    borderColor: colors.secondary,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  alertTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  body: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
});
