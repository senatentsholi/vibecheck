const { db } = require('./config/firebaseAdmin');

async function deleteQuery(snapshot) {
  for (const doc of snapshot.docs) {
    await doc.ref.delete();
  }
  return snapshot.size;
}

async function main() {
  const eventsSnapshot = await db.collection('events').get();
  const demoEventIds = eventsSnapshot.docs
    .filter((doc) => doc.id.startsWith('event-') || doc.id.startsWith('starter-'))
    .map((doc) => doc.id);

  for (const eventId of demoEventIds) {
    await db.collection('events').doc(eventId).delete();
    await deleteQuery(await db.collection('tickets').where('eventId', '==', eventId).get());
    await deleteQuery(await db.collection('bookings').where('eventId', '==', eventId).get());
    await deleteQuery(await db.collection('notifications').where('eventId', '==', eventId).get());

    const messages = await db.collection('eventChats').doc(eventId).collection('messages').get();
    await deleteQuery(messages);
    await db.collection('eventChats').doc(eventId).delete();
  }

  console.log(`Deleted ${demoEventIds.length} demo events.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
