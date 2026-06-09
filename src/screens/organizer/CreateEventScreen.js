import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import CustomButton from '../../components/CustomButton';
import { categories } from '../../constants/categories';
import colors from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventContext';
import { pickImageAsset } from '../../utils/pickImageAsset';

const initialForm = {
  title: '',
  category: 'Music',
  venue: '',
  location: '',
  date: '',
  description: '',
  capacity: '100',
  tiers: [
    { name: 'VVIP', price: '500' },
    { name: 'VIP', price: '350' },
    { name: 'Golden Circle', price: '250' },
    { name: 'General', price: '100' },
  ],
  posterUri: '',
  imageBase64: '',
  imageContentType: '',
};

export function normalizeTiers(tiers) {
  const cleanTiers = (tiers || [])
    .map((tier) => ({
      name: tier.name.trim(),
      price: Number(tier.price) || 0,
    }))
    .filter((tier) => tier.name);

  return cleanTiers.length ? cleanTiers : [{ name: 'General', price: 0 }];
}

export default function CreateEventScreen({ navigate }) {
  const { user } = useAuth();
  const { createEvent } = useEvents();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.title.trim() || !form.venue.trim()) {
      Alert.alert('Missing details', 'Please add at least an event title and venue.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category.trim() || 'Music',
        venue: form.venue.trim(),
        location: form.location.trim() || form.venue.trim(),
        date: form.date ? new Date(form.date).toISOString() : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        description: form.description.trim() || 'A new VibeCheck event.',
        organizerId: user.id,
        organizer: user.name,
        capacity: Number(form.capacity) || 100,
        tiers: normalizeTiers(form.tiers),
        featured: false,
        views: 0,
        likes: 0,
        imageUrl: '',
        color: colors.primary,
      };
      if (form.imageBase64) {
        payload.imageBase64 = form.imageBase64;
        payload.imageContentType = form.imageContentType;
      }
      const event = await createEvent(payload);
      Alert.alert('Event saved', `${event.title} is now available in discovery.`);
      navigate({ name: 'eventDetails', eventId: event.id });
    } catch (error) {
      Alert.alert('Could not create event', error?.response?.data?.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EventForm
      title="Create event"
      form={form}
      update={update}
      submitLabel={submitting ? 'Creating...' : 'Create event'}
      onSubmit={submit}
      onBack={() => navigate({ name: 'organizer' })}
      disabled={submitting}
    />
  );
}

export function EventForm({ title, form, update, submitLabel, onSubmit, onBack, disabled }) {
  const choosePoster = async () => {
    const asset = await pickImageAsset();
    if (asset?.denied) {
      Alert.alert('Permission needed', 'Please allow photo access to add an event poster.');
      return;
    }
    if (!asset) return;
    update('posterUri', asset.uri);
    update('imageBase64', asset.base64);
    update('imageContentType', asset.mimeType);
  };

  const updateTier = (index, key, value) => {
    update(
      'tiers',
      form.tiers.map((tier, tierIndex) => (tierIndex === index ? { ...tier, [key]: value } : tier)),
    );
  };

  const addTier = (name = '', price = '') => {
    update('tiers', [...form.tiers, { name, price }]);
  };

  const removeTier = (index) => {
    update('tiers', form.tiers.filter((tier, tierIndex) => tierIndex !== index));
  };

  return (
    <View style={styles.wrap}>
      <Pressable onPress={onBack}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.card}>
        <TextInput value={form.title} onChangeText={(value) => update('title', value)} placeholder="Event title" placeholderTextColor={colors.muted} style={styles.input} />
        <View style={styles.categoryWrap}>
          {categories.filter((item) => item !== 'All').map((item) => (
            <Pressable key={item} onPress={() => update('category', item)} style={[styles.categoryPill, form.category === item && styles.categoryPillActive]}>
              <Text style={[styles.categoryText, form.category === item && styles.categoryTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput value={form.venue} onChangeText={(value) => update('venue', value)} placeholder="Venue" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.location} onChangeText={(value) => update('location', value)} placeholder="Location" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.date} onChangeText={(value) => update('date', value)} placeholder="Date, e.g. 2026-07-15 19:00" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput value={form.description} onChangeText={(value) => update('description', value)} placeholder="Description" placeholderTextColor={colors.muted} multiline style={[styles.input, styles.textarea]} />
        <View style={styles.row}>
          <TextInput value={form.capacity} onChangeText={(value) => update('capacity', value)} placeholder="Capacity" placeholderTextColor={colors.muted} keyboardType="numeric" style={[styles.input, styles.half]} />
        </View>
        <View style={styles.tierSection}>
          <View style={styles.tierHeader}>
            <Text style={styles.tierTitle}>Ticket tiers</Text>
            <Pressable onPress={() => addTier()} style={styles.addTierButton}>
              <Text style={styles.addTierText}>Add tier</Text>
            </Pressable>
          </View>
          {form.tiers.map((tier, index) => (
            <View key={`${tier.name}-${index}`} style={styles.tierRow}>
              <TextInput value={tier.name} onChangeText={(value) => updateTier(index, 'name', value)} placeholder="Tier name" placeholderTextColor={colors.muted} style={[styles.input, styles.tierNameInput]} />
              <TextInput value={String(tier.price)} onChangeText={(value) => updateTier(index, 'price', value)} placeholder="Price" placeholderTextColor={colors.muted} keyboardType="numeric" style={[styles.input, styles.tierPriceInput]} />
              {form.tiers.length > 1 ? (
                <Pressable onPress={() => removeTier(index)} style={styles.removeTierButton}>
                  <Text style={styles.removeTierText}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
        {form.posterUri ? <Image source={{ uri: form.posterUri }} style={styles.posterPreview} /> : null}
        <Pressable onPress={choosePoster} disabled={disabled} style={styles.posterButton}>
          <Text style={styles.posterButtonText}>{form.posterUri ? 'Change event poster' : 'Add event poster'}</Text>
        </Pressable>
        <CustomButton title={submitLabel} onPress={onSubmit} disabled={disabled} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 20,
    gap: 14,
  },
  back: {
    color: colors.muted,
    fontWeight: '900',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  card: {
    gap: 12,
    borderRadius: 22,
    padding: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 14,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  textarea: {
    minHeight: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: colors.text,
  },
  tierSection: {
    gap: 10,
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  addTierButton: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addTierText: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '900',
  },
  tierRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  tierNameInput: {
    flex: 1,
  },
  tierPriceInput: {
    width: 92,
  },
  removeTierButton: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  removeTierText: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '900',
  },
  posterPreview: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  posterButton: {
    minHeight: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
  },
  posterButtonText: {
    color: colors.secondary,
    fontSize: 14,
    fontWeight: '900',
  },
});
