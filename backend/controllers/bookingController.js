const { createDocument, listDocuments } = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

async function createBooking(req, res) {
  const { eventId, guests, tableType } = req.body;
  if (!eventId) throw createError(400, 'Event id is required', 'BOOKING_EVENT_REQUIRED');

  const booking = await createDocument('bookings', {
    eventId,
    guests: Number(guests || 2),
    tableType: tableType || 'Standard',
    userId: req.user.id,
    status: 'reserved',
  });

  res.status(201).json({ booking });
}

async function getUserBookings(req, res) {
  if (req.params.id !== req.user.id) {
    throw createError(403, 'You can only view your own bookings', 'BOOKING_USER_FORBIDDEN');
  }

  const bookings = await listDocuments('bookings', (query) => query.where('userId', '==', req.params.id));
  res.json({ bookings });
}

module.exports = { createBooking, getUserBookings };
