import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCAL_STOREFRONT_ORIGIN,
  initializeLocalTests,
  localFetch,
  waitForLocalServices,
} from '../helpers/local.mjs';
import { getAdminServices } from '../../packages/firebase-server/core.js';

await initializeLocalTests();
await waitForLocalServices([3000]);
const { auth, db } = getAdminServices();
const origin = LOCAL_STOREFRONT_ORIGIN;
const password = 'Synthetic#2026';

async function request(method, body, token) {
  return fetch(`${origin}/api/profile/update`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
}

test(
  'actual signup and profile API preserve customer behavior and reject unauthorized writes',
  { timeout: 60000 },
  async () => {
    const email = `foundation-http-${process.pid}-${Date.now()}@asoatelier.test`;
    let uid;
    try {
      const signup = await localFetch(`${origin}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          firstName: 'Synthetic',
          lastName: 'Customer',
          phoneNumber: '',
        }),
        signal: AbortSignal.timeout(15000),
      });
      assert.equal(signup.status, 201);
      uid = (await signup.json()).uid;
      const signIn = await localFetch(
        'http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true }),
          signal: AbortSignal.timeout(10000),
        }
      );
      assert.equal(signIn.status, 200);
      const token = (await signIn.json()).idToken;
      const body = {
        userId: uid,
        firstName: 'Updated',
        lastName: 'Customer',
        phoneNumber: '',
        email,
      };
      assert.equal((await request('POST', body, token)).status, 200);
      assert.equal(
        (await db.doc(`users/${uid}`).get()).data().firstName,
        'Updated'
      );
      assert.equal(
        (
          await request(
            'PATCH',
            { userId: uid, newEmail: 'updated@asoatelier.test' },
            token
          )
        ).status,
        200
      );
      const before = (await db.doc(`users/${uid}`).get()).data();
      const ada = await auth.getUserByEmail('ada@asoatelier.test');
      const adaBefore = (await db.doc(`users/${ada.uid}`).get()).data();
      for (const [method, payload, credential, status] of [
        ['POST', body, null, 401],
        ['POST', body, 'invalid-token', 401],
        ['POST', { ...body, userId: ada.uid }, token, 403],
        ['POST', { ...body, isAdmin: true }, token, 400],
        ['POST', { ...body, unexpected: true }, token, 400],
        ['POST', { ...body, firstName: {} }, token, 400],
        ['POST', '{', token, 400],
        [
          'PATCH',
          { userId: uid, newEmail: 'bad@asoatelier.test', isAdmin: false },
          token,
          400,
        ],
      ]) {
        assert.equal(
          (await request(method, payload, credential)).status,
          status
        );
        assert.deepEqual((await db.doc(`users/${uid}`).get()).data(), before);
        assert.deepEqual(
          (await db.doc(`users/${ada.uid}`).get()).data(),
          adaBefore
        );
      }
      await db.doc(`users/${uid}`).delete();
      assert.equal((await request('POST', body, token)).status, 404);
    } finally {
      // Cleanup even if signup created an Auth user but failed before returning its UID.
      if (!uid) {
        try {
          uid = (await auth.getUserByEmail(email)).uid;
        } catch {
          /* No account created. */
        }
      }
      if (uid) {
        await db.doc(`users/${uid}`).delete();
        await auth.deleteUser(uid);
      }
      await db.terminate();
    }
  }
);
