const jwt = require('jsonwebtoken');
const { db } = require('../config/firebaseAdmin');
const { createError } = require('./errorMiddleware');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.query.token || null;

  if (!token) {
    throw createError(401, 'Authentication token is required', 'AUTH_REQUIRED');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'vibecheck-dev-secret');
    const snapshot = await db.collection('users').doc(decoded.id).get();
    req.user = snapshot.exists ? { id: snapshot.id, ...snapshot.data() } : decoded;
    next();
  } catch (error) {
    throw createError(401, 'Invalid or expired token', 'AUTH_INVALID');
  }
}

module.exports = { authMiddleware };
