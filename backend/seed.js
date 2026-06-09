const bcrypt = require('bcryptjs');
const { db } = require('./config/firebaseAdmin');
const { createDocument } = require('./services/firebaseService');

const DEFAULT_PASSWORD = 'Test1234!';

const users = [
  {
    id: 'user-asha',
    name: 'Asha Mokoena',
    email: 'asha@vibecheck.app',
    role: 'user',
    interests: ['Music', 'Food'],
    professionalMode: false,
  },
  {
    id: 'user-kabelo',
    name: 'Kabelo Thulo',
    email: 'kabelo@vibecheck.app',
    role: 'organizer',
    interests: ['Food', 'Business'],
    professionalMode: true,
  },
  {
    id: 'user-nthabeleng',
    name: 'Nthabeleng Radebe',
    email: 'nthabeleng@vibecheck.app',
    role: 'user',
    interests: ['Campus', 'Art'],
    professionalMode: false,
  },
  {
    id: 'user-thabo',
    name: 'Thabo Sello',
    email: 'thabo@vibecheck.app',
    role: 'organizer',
    interests: ['Drinks', 'Nightlife'],
    professionalMode: true,
  },
  {
    id: 'user-mpho',
    name: 'Mpho Lebakeng',
    email: 'mpho@vibecheck.app',
    role: 'user',
    interests: ['Business', 'Music'],
    professionalMode: false,
  },
];

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

const events = [];

const tickets = [];

const notifications = [];

async function clearCollection(name) {
  const snapshot = await db.collection(name).get();
  for (const doc of snapshot.docs) {
    await doc.ref.delete();
  }
}

async function clearEventChats() {
  const rooms = await db.collection('eventChats').get();
  for (const room of rooms.docs) {
    const messages = await room.ref.collection('messages').get();
    for (const message of messages.docs) {
      await message.ref.delete();
    }
    await room.ref.delete();
  }
}

async function main() {
  await clearEventChats();
  await clearCollection('tickets');
  await clearCollection('bookings');
  await clearCollection('notifications');
  await clearCollection('events');
  await clearCollection('users');

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);

  for (const user of users) {
    await createDocument('users', {
      name: user.name,
      email: user.email,
      passwordHash,
      role: user.role,
      interests: user.interests,
      professionalMode: user.professionalMode,
      avatarUrl: '',
    }, user.id);
  }

  for (const event of events) {
    await createDocument('events', event, event.id);
  }

  for (const ticket of tickets) {
    await createDocument('tickets', {
      eventId: ticket.eventId,
      userId: ticket.userId,
      userName: ticket.userName,
      eventTitle: ticket.eventTitle,
      eventDate: ticket.eventDate,
      eventVenue: ticket.eventVenue,
      tierName: ticket.tierName,
      price: ticket.price,
      code: ticket.code,
      status: ticket.status,
    }, ticket.id);
  }

  for (const notification of notifications) {
    await createDocument('notifications', notification, notification.id);
  }

  console.log('Seed complete.');
  console.log(`Password for all seeded users: ${DEFAULT_PASSWORD}`);
  console.log('Seeded accounts:');
  for (const user of users) {
    console.log(`- ${user.email} (${user.role}${user.professionalMode ? ', professional mode on' : ''})`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
