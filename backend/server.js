const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const chatRoutes = require('./routes/chatRoutes');
const eventRoutes = require('./routes/eventRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const profileRoutes = require('./routes/profileRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const { errorMiddleware, createError } = require('./middleware/errorMiddleware');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'vibecheck-api' });
});

app.use('/auth', authRoutes);
app.use('/bookings', bookingRoutes);
app.use('/chat', chatRoutes);
app.use('/events', eventRoutes);
app.use('/notifications', notificationRoutes);
app.use('/tickets', ticketRoutes);
app.use('/', profileRoutes);
app.use('/profile', profileRoutes);

app.use((req, res, next) => {
  next(createError(404, 'Route not found', 'ROUTE_NOT_FOUND'));
});

app.use(errorMiddleware);

const server = app.listen(port, () => {
  console.log(`VibeCheck API listening on port ${port}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the other backend process or set PORT to another value.`);
    process.exit(1);
  }

  console.error('Could not start VibeCheck API:', error);
  process.exit(1);
});
