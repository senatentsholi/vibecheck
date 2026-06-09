import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import EmptyState from '../../components/EmptyState';
import colors from '../../constants/colors';
import { useEvents } from '../../context/EventContext';
import { formatDate, formatTime, getMinPrice, money } from '../../utils/helpers';
import { getEventIcon } from '../../utils/uiMeta';

export default function EventDetailsScreen({ eventId, navigate, openChat }) {
  const { events, addTicket, reserveTable } = useEvents();
  const event = events.find((item) => item.id === eventId);

  if (!event) {
    return (
      <View style={styles.wrap}>
        <Pressable onPress={() => navigate({ name: 'home' })}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
        <EmptyState icon="calendar-remove" title="Event unavailable" body="This event could not be found." />
      </View>
    );
  }

  const buyTicket = async (tier) => {
    try {
      await addTicket(event.id, tier);
      Alert.alert('Ticket confirmed', `${tier.name} ticket for ${event.title} is ready.`);
      navigate({ name: 'tickets' });
    } catch (error) {
      Alert.alert('Could not buy ticket', error?.response?.data?.message || 'Please try again.');
    }
  };

  const reserve = async () => {
    try {
      await reserveTable(event.id);
      Alert.alert('Table requested', 'Your reservation request has been sent.');
    } catch (error) {
      Alert.alert('Could not reserve table', error?.response?.data?.message || 'Please try again.');
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable onPress={() => navigate({ name: 'home' })}>
        <Text style={styles.back}>Back</Text>
      </Pressable>

      <View style={[styles.hero, { backgroundColor: event.color || colors.primary }]}>
        {event.imageUrl ? <Image source={{ uri: event.imageUrl }} style={styles.heroImage} /> : null}
        <View style={styles.heroOverlay}>
          <MaterialCommunityIcons name={getEventIcon(event)} size={56} color={colors.text} />
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.category}>{event.category}</Text>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.meta}>{event.venue} - {event.location}</Text>
        <Text style={styles.meta}>{formatDate(event.date)} at {formatTime(event.date)}</Text>
      </View>

      <Text style={styles.description}>{event.description}</Text>

      <View style={styles.stats}>
        <Stat label="From" value={money(getMinPrice(event))} />
        <Stat label="Capacity" value={event.capacity || 'Open'} />
        <Stat label="Likes" value={event.likes || 0} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tickets</Text>
        {(event.tiers || [{ name: 'General', price: 0 }]).map((tier) => (
          <View key={tier.name} style={styles.tier}>
            <View>
              <Text style={styles.tierName}>{tier.name}</Text>
              <Text style={styles.tierPrice}>{money(tier.price)}</Text>
            </View>
            <CustomButton title="Buy" onPress={() => buyTicket(tier)} />
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <CustomButton title="Reserve table" variant="ghost" onPress={reserve} />
        <CustomButton title="Open chat" onPress={() => openChat(event)} />
      </View>
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 16,
  },
  back: {
    color: colors.muted,
    fontWeight: '900',
  },
  hero: {
    height: 230,
    borderRadius: 24,
    overflow: 'hidden',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.24)',
  },
  header: {
    gap: 6,
  },
  category: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  description: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  tier: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tierName: {
    color: colors.text,
    fontWeight: '900',
  },
  tierPrice: {
    color: colors.muted,
    fontWeight: '800',
  },
  actions: {
    gap: 10,
  },
});
