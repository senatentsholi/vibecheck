import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useEvents } from '../../context/EventContext';
import { EventForm, normalizeTiers } from './CreateEventScreen';

export default function EditEventScreen({ eventId, navigate }) {
  const { events, updateEvent } = useEvents();
  const event = events.find((item) => item.id === eventId);
  const [form, setForm] = useState({
    title: '',
    category: '',
    venue: '',
    location: '',
    date: '',
    description: '',
    capacity: '',
    tiers: [],
    posterUri: '',
    imageBase64: '',
    imageContentType: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!event) return;
    setForm({
      title: event.title || '',
      category: event.category || '',
      venue: event.venue || '',
      location: event.location || '',
      date: event.date || '',
      description: event.description || '',
      capacity: String(event.capacity ?? ''),
      tiers: (event.tiers?.length ? event.tiers : [{ name: 'General', price: 0 }]).map((tier) => ({
        name: tier.name || '',
        price: String(tier.price ?? ''),
      })),
      posterUri: event.imageUrl || '',
      imageBase64: '',
      imageContentType: '',
    });
  }, [event]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!event) {
      navigate({ name: 'organizer' });
      return;
    }
    setSubmitting(true);
    try {
      const updates = {
        title: form.title.trim(),
        category: form.category.trim() || event.category,
        venue: form.venue.trim(),
        location: form.location.trim(),
        date: form.date ? new Date(form.date).toISOString() : event.date,
        description: form.description.trim(),
        capacity: Number(form.capacity) || event.capacity,
        tiers: normalizeTiers(form.tiers),
      };
      if (form.imageBase64) {
        updates.imageBase64 = form.imageBase64;
        updates.imageContentType = form.imageContentType;
      }
      const nextEvent = await updateEvent(event.id, updates);
      Alert.alert('Event saved', `${nextEvent.title} has been updated.`);
      navigate({ name: 'eventDetails', eventId: nextEvent.id });
    } catch (error) {
      Alert.alert('Could not update event', error?.response?.data?.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EventForm
      title="Edit event"
      form={form}
      update={update}
      submitLabel={submitting ? 'Saving...' : 'Save changes'}
      onSubmit={submit}
      onBack={() => navigate({ name: 'organizer' })}
      disabled={submitting}
    />
  );
}
