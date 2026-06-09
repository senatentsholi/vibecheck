import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../constants/colors';
import { getEventIcon } from '../utils/uiMeta';
import { formatDate, getMinPrice, money } from '../utils/helpers';

export default function EventCard({ event, onPress, compact }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}>
      <View style={[styles.art, { backgroundColor: event.color || colors.primary }]}>
        {event.imageUrl ? <Image source={{ uri: event.imageUrl }} style={styles.artImage} /> : null}
        <View style={styles.artOverlay}>
          <MaterialCommunityIcons name={getEventIcon(event)} size={compact ? 34 : 42} color={colors.text} />
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.pill}>{event.category}</Text>
          {event.featured ? (
            <Text style={styles.trending}>
              <MaterialCommunityIcons name="fire" size={12} color={colors.accent} /> Trending
            </Text>
          ) : null}
        </View>
        <Text numberOfLines={1} style={styles.title}>{event.title}</Text>
        <Text numberOfLines={1} style={styles.venue}>{event.venue}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>
            <MaterialCommunityIcons name="calendar" size={12} color={colors.muted} /> {formatDate(event.date)}
          </Text>
          <Text numberOfLines={1} style={styles.price}>{money(getMinPrice(event))}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 13,
    borderRadius: 20,
    padding: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    boxShadow: '0 12px 24px rgba(0,0,0,0.26)',
  },
  compact: {
    width: 250,
    flexDirection: 'column',
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
  art: {
    width: 82,
    height: 82,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  artOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.24)',
  },
  body: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pill: {
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: colors.input,
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  trending: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  venue: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  price: {
    maxWidth: 78,
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'right',
  },
});
