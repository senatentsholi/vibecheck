const { db, bucket } = require('../config/firebaseAdmin');

const collections = {
  users: db.collection('users'),
  events: db.collection('events'),
  tickets: db.collection('tickets'),
  bookings: db.collection('bookings'),
  notifications: db.collection('notifications'),
};

function withTimestamps(data, isCreate = true) {
  const now = new Date().toISOString();
  return {
    ...data,
    updatedAt: now,
    ...(isCreate ? { createdAt: now } : {}),
  };
}

function toDataUrl(base64Data, contentType = 'image/jpeg') {
  return `data:${contentType};base64,${base64Data}`;
}

async function createDocument(collectionName, data, id) {
  const ref = id ? collections[collectionName].doc(id) : collections[collectionName].doc();
  const payload = withTimestamps(data);
  await ref.set(payload);
  return { id: ref.id, ...payload };
}

async function getDocument(collectionName, id) {
  const snapshot = await collections[collectionName].doc(id).get();
  if (!snapshot.exists) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

async function updateDocument(collectionName, id, data) {
  const payload = withTimestamps(data, false);
  await collections[collectionName].doc(id).update(payload);
  return getDocument(collectionName, id);
}

async function deleteDocument(collectionName, id) {
  await collections[collectionName].doc(id).delete();
  return { id };
}

async function listDocuments(collectionName, queryBuilder) {
  let query = collections[collectionName];
  if (queryBuilder) query = queryBuilder(query);
  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

async function uploadBase64Image(path, base64Data, contentType = 'image/jpeg') {
  if (!bucket) return toDataUrl(base64Data, contentType);
  try {
    const file = bucket.file(path);
    const buffer = Buffer.from(base64Data, 'base64');
    await file.save(buffer, { metadata: { contentType } });
    await file.makePublic();
    return file.publicUrl();
  } catch (error) {
    return toDataUrl(base64Data, contentType);
  }
}

module.exports = {
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  listDocuments,
  uploadBase64Image,
  toDataUrl,
};
