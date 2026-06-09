const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createDocument, listDocuments } = require('../services/firebaseService');
const { createError } = require('../middleware/errorMiddleware');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'vibecheck-dev-secret',
    { expiresIn: '7d' },
  );
}

async function register(req, res) {
  const { name, email, password, role = 'user' } = req.body;
  if (!name || !email || !password) {
    throw createError(400, 'Name, email, and password are required', 'AUTH_FIELDS_REQUIRED');
  }

  const existing = await listDocuments('users', (query) => query.where('email', '==', email.toLowerCase()).limit(1));
  if (existing.length) {
    throw createError(409, 'An account with this email already exists', 'AUTH_EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await createDocument('users', {
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    interests: [],
    professionalMode: false,
    avatarUrl: '',
  });
  const { passwordHash: omitted, ...safeUser } = user;

  res.status(201).json({ token: signToken(safeUser), user: safeUser });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    throw createError(400, 'Email and password are required', 'AUTH_FIELDS_REQUIRED');
  }

  const users = await listDocuments('users', (query) => query.where('email', '==', email.toLowerCase()).limit(1));
  const user = users[0];
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw createError(401, 'Invalid email or password', 'AUTH_BAD_CREDENTIALS');
  }

  const { passwordHash: omitted, ...safeUser } = user;
  res.json({ token: signToken(safeUser), user: safeUser });
}

module.exports = { register, login };
