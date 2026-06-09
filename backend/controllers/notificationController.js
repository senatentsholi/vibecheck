const { createDocument, listDocuments } = require('../services/firebaseService');

async function listNotifications(req, res) {
  const notifications = await listDocuments('notifications', (query) => query.orderBy('createdAt', 'desc'));
  res.json({
    notifications: notifications.filter((item) => item.userId === req.user.id || item.userId === '*'),
  });
}

async function createNotification(req, res) {
  const notification = await createDocument('notifications', {
    title: req.body.title,
    body: req.body.body,
    userId: req.body.userId || '*',
    read: false,
    type: req.body.type || 'general',
    ticketId: req.body.ticketId || null,
  });

  res.status(201).json({ notification });
}

module.exports = { listNotifications, createNotification };
