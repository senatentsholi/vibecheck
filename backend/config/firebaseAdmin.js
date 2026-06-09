const fs = require('node:fs');
const path = require('node:path');
const admin = require('firebase-admin');

const localServiceAccountPath = path.join(__dirname, '..', '..', 'config', 'vibecheck-105de-firebase-adminsdk-fbsvc-05c0f3ec72.json');

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return null;
  }

  if (fs.existsSync(localServiceAccountPath)) {
    return require(localServiceAccountPath);
  }

  return null;
}

function getCredential() {
  const serviceAccount = loadServiceAccount();
  if (serviceAccount) {
    return admin.credential.cert(serviceAccount);
  }

  return admin.credential.applicationDefault();
}

function getStorageBucket(serviceAccount) {
  if (process.env.FIREBASE_STORAGE_BUCKET) {
    return process.env.FIREBASE_STORAGE_BUCKET;
  }

  if (serviceAccount?.project_id) {
    return `${serviceAccount.project_id}.appspot.com`;
  }

  return undefined;
}

const serviceAccount = loadServiceAccount();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: getCredential(),
    storageBucket: getStorageBucket(serviceAccount),
  });
}

const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });
const bucket = getStorageBucket(serviceAccount) ? admin.storage().bucket() : null;

module.exports = { admin, db, bucket };
