import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { prepareLocalEnvironment } from '../../scripts/firebase-test-environment.mjs';
import { getAdminServices, verifyIdentity, lookupAdministrator } from '../../packages/firebase-server/core.js';
import { updateCustomerProfile } from '../../packages/firebase-server/profile.js';

await prepareLocalEnvironment();
const require = createRequire(new URL('../../apps/storefront/package.json', import.meta.url));
const { initializeApp, deleteApp } = require('firebase/app');
const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, deleteDoc, deleteField, terminate, setLogLevel } = require('firebase/firestore');
setLogLevel('silent'); // Expected permission denials are asserted below.
const { app, auth, db } = getAdminServices();
const password = 'Synthetic#2026';
const prefix = `foundation-${process.pid}-${Date.now()}`;
const users = [];
const clients = [];

async function client(email, pass = password) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-aso-atelier-local' }, `${prefix}-${clients.length}`);
  const clientAuth = getAuth(app);
  connectAuthEmulator(clientAuth, 'http://127.0.0.1:9199', { disableWarnings: true });
  const clientDb = getFirestore(app);
  connectFirestoreEmulator(clientDb, '127.0.0.1', 8180);
  clients.push({ app, db: clientDb });
  const credential = email ? await signInWithEmailAndPassword(clientAuth, email, pass) : null;
  return { db: clientDb, user: credential?.user, identity: credential ? await verifyIdentity(await credential.user.getIdToken()) : null };
}

async function synthetic(suffix) {
  const uid = `${prefix}-${suffix}`;
  const email = `${uid}@asoatelier.test`;
  await auth.createUser({ uid, email, password });
  users.push(uid);
  return { uid, ...(await client(email)) };
}

async function deniedUnchanged(uid, attempt) {
  const before = (await db.doc(`users/${uid}`).get()).data();
  await assert.rejects(attempt, error => error.code === 'permission-denied');
  assert.deepEqual((await db.doc(`users/${uid}`).get()).data(), before);
}

test('local Admin foundation and client role integrity', { timeout: 60000 }, async t => {
  try {
    await t.test('named app, local Auth and Firestore, and seeded trusted identities', async () => {
      assert.equal(app.options.projectId, 'demo-aso-atelier-local');
      assert.equal(getAdminServices().app, app);
      const reloaded = await import(`../../packages/firebase-server/core.js?reload=${Date.now()}`);
      assert.equal(reloaded.getAdminServices().app, app);
      assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9199');
      assert.ok((await auth.getUserByEmail('ada@asoatelier.test')).uid);
      assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8180');
      for (const [name, expected] of [['ada', true], ['tunde', false], ['amina', false]]) {
        const signed = await client(`${name}@asoatelier.test`, 'Atelier#2026');
        const result = await lookupAdministrator(signed.identity);
        assert.equal(result.uid, signed.user.uid);
        assert.equal(result.profile.email, `${name}@asoatelier.test`);
        assert.equal(result.isAdmin, expected);
      }
      assert.equal(db.projectId, 'demo-aso-atelier-local');
      await assert.rejects(lookupAdministrator({ uid: 'arbitrary-request-uid' }), { code: 'identity' });
      await assert.rejects(verifyIdentity('invalid-token'), { code: 'identity' });
    });

    const customer = await synthetic('customer');
    const other = await synthetic('other');
    const anonymous = await client();
    const ref = doc(customer.db, 'users', customer.uid);
    const profile = { firstName: 'Synthetic', lastName: 'Customer', email: `${prefix}@asoatelier.test`, phoneNumber: '', isAdmin: false };

    await t.test('missing profile and malformed role values never grant administrator access', async () => {
      assert.deepEqual(await lookupAdministrator(customer.identity), { uid: customer.uid, profile: null, isAdmin: false });
      for (const data of [{}, ...[false, null, 'true', 1, {}, []].map(isAdmin => ({ isAdmin }))]) {
        await db.doc(`users/${customer.uid}`).set(data);
        assert.equal((await lookupAdministrator(customer.identity)).isAdmin, false);
      }
      await db.doc(`users/${customer.uid}`).delete();
    });

    await t.test('anonymous and owner privilege creation attempts are rejected unchanged', async () => {
      await deniedUnchanged(customer.uid, () => setDoc(doc(anonymous.db, 'users', customer.uid), { isAdmin: true }));
      for (const isAdmin of [true, 'true', 1, null, {}]) await deniedUnchanged(customer.uid, () => setDoc(ref, { ...profile, isAdmin }));
    });

    await t.test('customer creation, own reads and permitted updates succeed', async () => {
      await setDoc(ref, profile);
      assert.equal((await getDoc(ref)).data().isAdmin, false);
      await updateDoc(ref, { firstName: 'Updated', phoneNumber: '+1 416 555 0100' });
      await setDoc(ref, { lastName: 'Merged' }, { merge: true });
      assert.equal((await getDoc(ref)).data().lastName, 'Merged');
      await setDoc(ref, { ...profile, firstName: 'Permitted replacement' });
      await setDoc(doc(other.db, 'users', other.uid), { firstName: 'No role field' });
      await updateDoc(doc(other.db, 'users', other.uid), { firstName: 'Still customer' });
      assert.equal((await lookupAdministrator(other.identity)).isAdmin, false);
      await deniedUnchanged(other.uid, () => updateDoc(doc(other.db, 'users', other.uid), { isAdmin: true }));
    });

    await t.test('partial, merge, replacement, field-removal and cross-user attacks leave documents unchanged', async () => {
      for (const attempt of [
        () => updateDoc(ref, { isAdmin: true }),
        () => setDoc(ref, { isAdmin: true }, { merge: true }),
        () => setDoc(ref, { ...profile, isAdmin: true }),
        () => setDoc(ref, { firstName: 'Replacement removing role' }),
        () => updateDoc(ref, { isAdmin: deleteField() }),
        () => deleteDoc(ref),
        () => updateDoc(doc(other.db, 'users', customer.uid), { isAdmin: true }),
        () => setDoc(doc(other.db, 'users', customer.uid), { ...profile, isAdmin: true }),
        () => updateDoc(doc(anonymous.db, 'users', customer.uid), { isAdmin: true }),
      ]) await deniedUnchanged(customer.uid, attempt);
      await assert.rejects(getDoc(doc(other.db, 'users', customer.uid)), error => error.code === 'permission-denied');
      const ada = await auth.getUserByEmail('ada@asoatelier.test');
      await deniedUnchanged(ada.uid, () => updateDoc(doc(customer.db, 'users', ada.uid), { isAdmin: false }));
      const adaClient = await client('ada@asoatelier.test', 'Atelier#2026');
      await deniedUnchanged(ada.uid, () => updateDoc(doc(adaClient.db, 'users', ada.uid), { isAdmin: false }));
    });

    await t.test('profile service uses verified ownership and allowlisted fields only', async () => {
      await updateCustomerProfile(customer.identity, 'POST', { userId: customer.uid, firstName: 'API', lastName: 'Customer', phoneNumber: '', email: 'ignored@asoatelier.test' });
      assert.equal((await db.doc(`users/${customer.uid}`).get()).data().firstName, 'API');
      await updateCustomerProfile(customer.identity, 'PATCH', { userId: customer.uid, newEmail: 'new@asoatelier.test' });
      const before = (await db.doc(`users/${customer.uid}`).get()).data();
      for (const body of [
        { userId: customer.uid, firstName: 'Bad', lastName: 'Input', isAdmin: true },
        { userId: customer.uid, firstName: 'Bad', lastName: 'Input', unexpected: true },
        { userId: customer.uid, firstName: {}, lastName: 'Input' },
      ]) await assert.rejects(updateCustomerProfile(customer.identity, 'POST', body), { code: 'input' });
      await assert.rejects(updateCustomerProfile(customer.identity, 'PATCH', { userId: other.uid, newEmail: 'bad@asoatelier.test' }), { code: 'ownership' });
      assert.deepEqual((await db.doc(`users/${customer.uid}`).get()).data(), before);
      await db.doc(`users/${other.uid}`).delete();
      await assert.rejects(updateCustomerProfile(other.identity, 'PATCH', { userId: other.uid, newEmail: 'missing@asoatelier.test' }), { code: 'missing' });
    });
  } finally {
    for (const client of clients) { await terminate(client.db); await deleteApp(client.app); }
    for (const uid of users) { await db.doc(`users/${uid}`).delete(); await auth.deleteUser(uid); }
    await db.terminate();
  }
});
