const { db } = require('../config/firebaseAdmin');
const { getDocument } = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

function getThreadParticipant(message, event, viewerId) {
  if (viewerId === event.organizerId) {
    return message.senderId === event.organizerId ? message.recipientId : message.senderId;
  }
  return viewerId;
}

async function listConversations(req, res) {
  const eventsSnapshot = await db.collection('events').get();
  const events = eventsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const conversations = [];

  for (const event of events) {
    const snapshot = await db
      .collection('eventChats')
      .doc(event.id)
      .collection('messages')
      .orderBy('createdAt', 'asc')
      .get();

    const messages = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const visibleMessages = messages.filter((message) => {
      if (req.user.id === event.organizerId) {
        return message.senderId === event.organizerId || message.recipientId === event.organizerId || !message.recipientId;
      }
      return message.senderId === req.user.id || message.recipientId === req.user.id;
    });

    const grouped = visibleMessages.reduce((acc, message) => {
      const participantId = getThreadParticipant(message, event, req.user.id);
      if (!participantId) return acc;
      const participantName = message.senderId === participantId ? message.senderName : message.recipientName || 'Guest';
      const current = acc[participantId] || { messages: [], participantId, participantName };
      acc[participantId] = { ...current, messages: [...current.messages, message] };
      return acc;
    }, {});

    Object.values(grouped).forEach((thread) => {
      const lastMessage = thread.messages[thread.messages.length - 1];
      conversations.push({
        id: `${event.id}:${thread.participantId}`,
        event,
        participantId: thread.participantId,
        participantName: req.user.id === event.organizerId ? thread.participantName : event.organizer || 'Organizer',
        lastMessage,
        unread: lastMessage?.senderId !== req.user.id,
      });
    });
  }

  conversations.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
  res.json({ conversations });
}

async function listEventMessages(req, res) {
  const event = await getDocument('events', req.params.eventId);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');
  const participantId = req.query.participantId;

  const snapshot = await db
    .collection('eventChats')
    .doc(req.params.eventId)
    .collection('messages')
    .orderBy('createdAt', 'asc')
    .get();

  const messages = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((message) => {
      if (req.user.id === event.organizerId) {
        if (!participantId) return true;
        return message.senderId === participantId || message.recipientId === participantId;
      }
      return message.senderId === req.user.id || message.recipientId === req.user.id;
    });
  res.json({ event, organizerId: event.organizerId, messages });
}

async function sendEventMessage(req, res) {
  const event = await getDocument('events', req.params.eventId);
  if (!event) throw createError(404, 'Event not found', 'EVENT_NOT_FOUND');

  const text = String(req.body.text || '').trim();
  if (!text) throw createError(400, 'Message text is required', 'CHAT_TEXT_REQUIRED');

  const payload = {
    text,
    senderId: req.user.id,
    senderName: req.user.name,
    senderMode: req.user.id === event.organizerId && req.user.professionalMode ? 'organizer' : 'user',
    recipientId: req.user.id === event.organizerId ? req.body.recipientId || null : event.organizerId,
    recipientName: req.user.id === event.organizerId ? req.body.recipientName || 'Guest' : event.organizer || 'Organizer',
    createdAt: new Date().toISOString(),
  };

  const ref = await db.collection('eventChats').doc(req.params.eventId).collection('messages').add(payload);
  if (payload.recipientId) {
    await db.collection('notifications').add({
      userId: payload.recipientId,
      title: payload.senderMode === 'organizer' ? 'Organizer replied' : 'New event message',
      body: `${event.title}: ${text}`,
      read: false,
      type: 'message',
      eventId: event.id,
      senderId: req.user.id,
      createdAt: payload.createdAt,
      updatedAt: payload.createdAt,
    });
  }
  res.status(201).json({ message: { id: ref.id, ...payload } });
}

module.exports = { listConversations, listEventMessages, sendEventMessage };
