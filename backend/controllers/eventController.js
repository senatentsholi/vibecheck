const {
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  listDocuments,
  uploadBase64Image,
} = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

async function listEvents(req, res) {
  const { category, search } = req.query;
  let events = await listDocuments('events', (query) => query.orderBy('date', 'asc'));

  if (category && category !== 'All') {
    events = events.filter((event) => event.category === category);
  }

  if (search) {
    const cleanSearch = search.toLowerCase();
    events = events.filter((event) =>
      [event.title, event.venue, event.location, event.category].join(' ').toLowerCase().includes(cleanSearch),
    );
  }

  res.json({ events });
}

async function getEvent(req, res) {
  const event = await getDocument('events', req.params.id);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');
  res.json({ event });
}

async function createEvent(req, res) {
  if (!req.user.professionalMode) {
    throw createError(403, 'Turn on Professional Mode before creating events', 'PRO_MODE_REQUIRED');
  }

  const payload = {
    ...req.body,
    organizerId: req.user.id,
    organizer: req.user.name,
    organizerAvatarUrl: req.user.avatarUrl || '',
    views: 0,
    likes: 0,
  };

  if (req.body.imageBase64) {
    payload.imageUrl = await uploadBase64Image(`events/${Date.now()}.jpg`, req.body.imageBase64, req.body.imageContentType);
    delete payload.imageBase64;
    delete payload.imageContentType;
  }

  const event = await createDocument('events', payload);
  res.status(201).json({ event });
}

async function updateEvent(req, res) {
  const event = await getDocument('events', req.params.id);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');
  if (!req.user.professionalMode) {
    throw createError(403, 'Turn on Professional Mode before updating events', 'PRO_MODE_REQUIRED');
  }
  if (event.organizerId !== req.user.id) {
    throw createError(403, 'Only the event creator can update this event', 'EVENT_OWNER_REQUIRED');
  }

  const updates = { ...req.body };
  if (req.body.imageBase64) {
    updates.imageUrl = await uploadBase64Image(`events/${req.params.id}.jpg`, req.body.imageBase64, req.body.imageContentType);
    delete updates.imageBase64;
    delete updates.imageContentType;
  }

  const updatedEvent = await updateDocument('events', req.params.id, updates);
  res.json({ event: updatedEvent });
}

async function deleteEvent(req, res) {
  const event = await getDocument('events', req.params.id);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');
  if (!req.user.professionalMode) {
    throw createError(403, 'Turn on Professional Mode before deleting events', 'PRO_MODE_REQUIRED');
  }
  if (event.organizerId !== req.user.id) {
    throw createError(403, 'Only the event creator can delete this event', 'EVENT_OWNER_REQUIRED');
  }

  await deleteDocument('events', req.params.id);
  res.json({ id: req.params.id });
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent };
