import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import CategoryChip from '../../components/CategoryChip';
import EmptyState from '../../components/EmptyState';
import EventCard from '../../components/EventCard';
import SearchBar from '../../components/SearchBar';
import colors from '../../constants/colors';
import { useEvents } from '../../context/EventContext';
import { eventScore } from '../../utils/helpers';

export default function DiscoverScreen({ openEvent }) {
  const { events, categories } = useEvents();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    return events
      .filter((event) => category === 'All' || event.category === category)
      .filter((event) => {
        if (!search) return true;
        return [event.title, event.description, event.venue, event.location].join(' ').toLowerCase().includes(search);
      })
      .sort((first, second) => eventScore(second) - eventScore(first));
  }, [events, query, category]);

  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.kicker}>Discover</Text>
        <Text style={styles.title}>Browse every event</Text>
      </View>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search by event, venue, or area..." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {categories.map((item) => (
          <CategoryChip key={item} label={item} active={item === category} onPress={() => setCategory(item)} />
        ))}
      </ScrollView>
      {results.length ? (
        <View style={styles.list}>
          {results.map((event) => (
            <EventCard key={event.id} event={event} onPress={() => openEvent(event)} />
          ))}
        </View>
      ) : (
        <EmptyState icon="calendar-search" title="No events found" body="Try another search term or category." />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 16,
  },
  kicker: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  categories: {
    paddingRight: 20,
  },
  list: {
    gap: 12,
  },
});
