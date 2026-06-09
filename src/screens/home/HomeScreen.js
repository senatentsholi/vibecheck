import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import CategoryChip from '../../components/CategoryChip';
import EventCard from '../../components/EventCard';
import SearchBar from '../../components/SearchBar';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventContext';
import { eventScore } from '../../utils/helpers';
import { useMemo, useState } from 'react';

export default function HomeScreen({ navigate, openEvent }) {
  const { user } = useAuth();
  const { events, categories } = useEvents();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filteredEvents = useMemo(() => {
    const search = query.trim().toLowerCase();
    return events
      .filter((event) => category === 'All' || event.category === category)
      .filter((event) => {
        if (!search) return true;
        return [event.title, event.venue, event.location, event.category].join(' ').toLowerCase().includes(search);
      })
      .sort((first, second) => eventScore(second) - eventScore(first));
  }, [events, query, category]);

  const featured = filteredEvents.filter((event) => event.featured).slice(0, 4);
  const upcoming = filteredEvents.slice(0, 8);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>Welcome back, {user?.name?.split(' ')[0] || 'there'}</Text>
          <Text style={styles.title} numberOfLines={2}>What's the vibe tonight?</Text>
        </View>
        <Pressable onPress={() => navigate({ name: 'profile' })} style={styles.profileDot}>
          <Text style={styles.profileInitial}>{user?.name?.[0]?.toUpperCase() || 'V'}</Text>
        </Pressable>
      </View>

      <SearchBar value={query} onChangeText={setQuery} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {categories.map((item) => (
          <CategoryChip key={item} label={item} active={item === category} onPress={() => setCategory(item)} />
        ))}
      </ScrollView>

      {featured.length ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending now</Text>
            <Text onPress={() => navigate({ name: 'discover' })} style={styles.link}>See all</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredRow}>
            {featured.map((event) => (
              <EventCard key={event.id} event={event} compact onPress={() => openEvent(event)} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming events</Text>
        <View style={styles.list}>
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} onPress={() => openEvent(event)} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: -20,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 34,
    paddingBottom: 28,
    backgroundColor: colors.primary,
  },
  kicker: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    opacity: 0.76,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    maxWidth: 260,
  },
  profileDot: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  profileInitial: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  categories: {
    paddingRight: 20,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  link: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '900',
  },
  featuredRow: {
    gap: 12,
    paddingRight: 20,
  },
  list: {
    gap: 12,
  },
});
