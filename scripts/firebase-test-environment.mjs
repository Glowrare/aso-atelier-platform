import { appLocalEnvironment, assertLocalEmulators } from './local-services.mjs';

export const adminLocalEnvironment = Object.freeze({
  FIREBASE_ADMIN_MODE: 'emulator', FIREBASE_ADMIN_PROJECT_ID: 'demo-aso-atelier-local',
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9199', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180',
});

export async function prepareLocalEnvironment({ emulators = true } = {}) {
  // Validate files before propagating them; never log local values.
  const apps = [await appLocalEnvironment('storefront'), await appLocalEnvironment('admin')];
  for (const values of apps) {
    for (const [key, value] of Object.entries(adminLocalEnvironment)) {
      if (values[key] && values[key] !== value) throw new Error('Conflicting local Admin configuration');
    }
    if (Object.keys(values).some(key => /^(GOOGLE_|GCLOUD_|CLOUDSDK_|FIREBASE_TOKEN$|FIREBASE_CONFIG$)/.test(key) && values[key])) {
      throw new Error('Credential configuration is not permitted in local verification');
    }
  }
  for (const key of Object.keys(process.env)) {
    if (/^(NEXT_PUBLIC_|FIREBASE_|FIRESTORE_|R2_|STRIPE_|GOOGLE_|GCLOUD_|CLOUDSDK_|GCE_METADATA_|METADATA_SERVER_DETECTION$)/.test(key)) delete process.env[key];
  }
  Object.assign(process.env, ...apps, adminLocalEnvironment);
  if (emulators) await assertLocalEmulators();
}
