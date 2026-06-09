import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import EventCard from '../../components/EventCard';
import EmptyState from '../../components/EmptyState';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventContext';

export default function OrganizerDashboard({ navigate, openEvent }) {
  const { user } = useAuth();
  const { events, tickets, deleteEvent } = useEvents();
  const managedEvents = events.filter((event) => event.organizerId === user.id);
  const managedEventIds = new Set(managedEvents.map((event) => event.id));
  const managedTickets = tickets.filter((ticket) => managedEventIds.has(ticket.eventId));
  const revenue = managedTickets.reduce((total, ticket) => total + Number(ticket.price || 0), 0);

  const confirmDelete = (event) => {
    Alert.alert('Delete event?', `${event.title} will be removed from discovery.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteEvent(event.id)
            .then(() => Alert.alert('Event deleted', `${event.title} has been removed.`))
            .catch(() => Alert.alert('Could not delete event', 'Only the event creator can delete this event.')),
      },
    ]);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable onPress={() => navigate({ name: 'profile' })}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
        <Pressable onPress={() => navigate({ name: 'createEvent' })}>
          <Text style={styles.create}>Create</Text>
        </Pressable>
      </View>
      <View style={styles.hero}>
        <Text style={styles.title}>Organizer dashboard</Text>
        <Text style={styles.subtitle}>Track your events, audience, and revenue.</Text>
      </View>
      <View style={styles.grid}>
        <Metric label="Events" value={managedEvents.length} />
        <Metric label="Tickets" value={managedTickets.length} />
        <Metric label="Revenue" value={`M${revenue}`} />
        <Metric label="Views" value={managedEvents.reduce((total, event) => total + event.views, 0)} />
      </View>
      <Text style={styles.section}>Manage events</Text>
      {managedEvents.length ? (
        <View style={styles.list}>
          {managedEvents.map((event) => (
            <View key={event.id} style={styles.manageItem}>
              <EventCard event={event} onPress={() => openEvent(event)} />
              <View style={styles.actions}>
                <Pressable onPress={() => navigate({ name: 'editEvent', eventId: event.id })} style={styles.editButton}>
                  <Text style={styles.editText}>Edit event</Text>
                </Pressable>
                <Pressable onPress={() => confirmDelete(event)} style={styles.deleteButton}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState icon="ticket-account" title="Ready to host" body="Create an event to start tracking tickets, revenue, and views." />
      )}
    </View>
  );
}

function Metric({ label, value }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  back: { color: colors.muted, fontWeight: '900' },
  create: { color: colors.secondary, fontWeight: '900' },
  hero: { marginHorizontal: -20, paddingHorizontal: 20, paddingVertical: 24, backgroundColor: colors.primary },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.text, opacity: 0.76, fontSize: 13, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  metric: { width: '47%', borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14 },
  metricValue: { color: colors.text, fontSize: 22, fontWeight: '900' },
  metricLabel: { color: colors.muted, marginTop: 4, fontSize: 12, fontWeight: '800' },
  section: { color: colors.text, fontSize: 14, fontWeight: '900', textTransform: 'uppercase' },
  list: { gap: 12 },
  manageItem: { gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 },
  editButton: { borderRadius: 999, backgroundColor: colors.input, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 7 },
  editText: { color: colors.secondary, fontSize: 12, fontWeight: '900' },
  deleteButton: { borderRadius: 999, backgroundColor: 'rgba(239, 68, 68, 0.12)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.35)', paddingHorizontal: 12, paddingVertical: 7 },
  deleteText: { color: '#FCA5A5', fontSize: 12, fontWeight: '900' },
});
