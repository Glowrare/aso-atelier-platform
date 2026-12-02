// Trusted internal Node entry point for the local seed and tests. Never import in UI.
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const appName = 'aso-atelier-server';
// Next.js can reload this module while the Admin SDK retains its app registry.
const stateKey = Symbol.for('aso-atelier.firebase-server');
const state = globalThis[stateKey] ||= { identities: new WeakSet(), configuration: null };

export class FoundationError extends Error {
  constructor(code, message) { super(message); this.name = 'FoundationError'; this.code = code; }
}

// Bound caller latency even when the SDK retries a temporarily unavailable service.
// The SDK operation can finish in the background; failures never grant access.
export async function withServiceDeadline(operation) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new FoundationError('unavailable', 'Firebase service unavailable')), 5000);
    })]);
  } finally { clearTimeout(timer); }
}

export function validateAdminConfiguration(env = process.env) {
  const fail = () => { throw new FoundationError('configuration', 'Invalid Firebase Admin server configuration'); };
  if (typeof window !== 'undefined' || typeof process === 'undefined' || !process.versions?.node || process.env.NEXT_RUNTIME === 'edge') fail();
  const mode = env.FIREBASE_ADMIN_MODE;
  const projectId = env.FIREBASE_ADMIN_PROJECT_ID;
  if (!projectId || (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== projectId)) fail();
  if (mode === 'emulator') {
    if (projectId !== 'demo-aso-atelier-local' ||
        env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9199' ||
        env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8180' ||
        env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== 'true' ||
        (env.METADATA_SERVER_DETECTION && env.METADATA_SERVER_DETECTION !== 'none') ||
        Object.keys(env).some(key => /^GCE_METADATA_/.test(key) && env[key]) ||
        Object.keys(env).some(key => /^(GOOGLE_|GCLOUD_|CLOUDSDK_|FIREBASE_TOKEN$|FIREBASE_CONFIG$)/.test(key) && env[key])) fail();
  } else if (mode === 'production') {
    if (env.NODE_ENV !== 'production' || projectId.startsWith('demo-') ||
        env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== 'false' || !env.GOOGLE_APPLICATION_CREDENTIALS ||
        Object.keys(env).some(key => /EMULATOR/.test(key) && key !== 'NEXT_PUBLIC_USE_FIREBASE_EMULATOR' && env[key])) fail();
  } else fail();
  return { mode, projectId };
}

export function getAdminServices() {
  const configuration = validateAdminConfiguration();
  // google-auth-library probes metadata even with an explicit demo project.
  // Disable discovery before constructing either SDK client, only in emulator mode.
  if (configuration.mode === 'emulator') process.env.METADATA_SERVER_DETECTION = 'none';
  const fingerprint = JSON.stringify(configuration);
  if (state.configuration && state.configuration !== fingerprint) {
    throw new FoundationError('configuration', 'Firebase Admin configuration changed after initialization');
  }
  let app = getApps().find(item => item.name === appName);
  if (app && (!state.configuration || app.options.projectId !== configuration.projectId)) {
    throw new FoundationError('configuration', 'Unexpected Firebase Admin application');
  }
  if (!app) {
    app = initializeApp({ projectId: configuration.projectId,
      ...(configuration.mode === 'production' ? { credential: applicationDefault() } : {}) }, appName);
    state.configuration = fingerprint;
  }
  return { app, auth: getAuth(app), db: getFirestore(app) };
}

export async function verifyIdentity(idToken) {
  const { auth } = getAdminServices();
  if (typeof idToken !== 'string' || !idToken || idToken.length > 16384) {
    throw new FoundationError('identity', 'Invalid authentication token');
  }
  let decoded;
  try { decoded = await withServiceDeadline(auth.verifyIdToken(idToken)); }
  catch (error) {
    if (error.code === 'unavailable') throw error;
    if (['auth/internal-error', 'app/network-error', 'auth/network-request-failed'].includes(error.code)) {
      throw new FoundationError('unavailable', 'Authentication service unavailable');
    }
    throw new FoundationError('identity', 'Invalid authentication token');
  }
  const identity = Object.freeze({ uid: decoded.uid });
  state.identities.add(identity);
  return identity;
}

export function requireVerifiedIdentity(identity) {
  if (!identity || !state.identities.has(identity)) throw new FoundationError('identity', 'A server-verified identity is required');
  return identity.uid;
}

export async function lookupAdministrator(identity) {
  const uid = requireVerifiedIdentity(identity);
  const { db } = getAdminServices();
  let snapshot;
  try { snapshot = await withServiceDeadline(db.doc(`users/${uid}`).get()); }
  catch { throw new FoundationError('unavailable', 'User profile service unavailable'); }
  const profile = snapshot.exists ? snapshot.data() : null;
  return { uid, profile, isAdmin: profile?.isAdmin === true };
}
