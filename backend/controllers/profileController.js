const { db } = require('../config/firebaseAdmin');
const { uploadBase64Image } = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

async function getMe(req, res) {
  const snapshot = await db.collection('users').doc(req.user.id).get();
  if (!snapshot.exists) throw createError(404, 'User not found', 'USER_NOT_FOUND');
  res.json({ user: { id: snapshot.id, ...snapshot.data() } });
}

async function updateMe(req, res) {
  const updates = { ...req.body };

  if (req.body.avatarBase64) {
    updates.avatarUrl = await uploadBase64Image(
      `avatars/${req.user.id}.jpg`,
      req.body.avatarBase64,
      req.body.avatarContentType,
    );
    delete updates.avatarBase64;
    delete updates.avatarContentType;
  }

  if (typeof updates.professionalMode !== 'undefined') {
    updates.professionalMode = updates.professionalMode === true || updates.professionalMode === 'true';
  }

  updates.updatedAt = new Date().toISOString();
  await db.collection('users').doc(req.user.id).set(updates, { merge: true });

  const snapshot = await db.collection('users').doc(req.user.id).get();
  res.json({ user: { id: snapshot.id, ...snapshot.data() } });
}

module.exports = { getMe, updateMe };
