import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initializeLocalTests,
  LOCAL_ADMIN_ORIGIN,
  localFetch,
  signIn,
  temporaryProducts,
  waitForLocalServices,
} from '../helpers/local.mjs';
import { getAdminServices } from '../../packages/firebase-server/core.js';
import { randomUUID } from 'node:crypto';
import {
  CSV_HEADER,
  csvDocument,
  supplierCsvRow,
} from '../fixtures/catalog-csv.mjs';

await initializeLocalTests();
await waitForLocalServices([3001]);
const { db } = getAdminServices();
const url = `${LOCAL_ADMIN_ORIGIN}/api/products/import`;

test(
  'authorized import is atomic, validates input and preserves existing products',
  { timeout: 60000 },
  async () => {
    const owned = temporaryProducts(db);
    const prefix = randomUUID().replaceAll('-', '');
    const ids = ['a', 'b', 'c', 'd'].map(
      (suffix) => `import-${prefix}-${suffix}`,
    );
    const collection = db.collection('allProducts');
    const row = (suffix, price = '125.00', colour = 'indigo') =>
      supplierCsvRow({
        sku: `${prefix}-${suffix}`,
        name: `${owned.prefix} Tunic`,
        decription: 'Cotton',
        colour,
        price,
      });
    const send = (token, ...rows) =>
      localFetch(url, {
        method: 'POST',
        body: csvDocument(CSV_HEADER, rows),
        headers: {
          'Content-Type': 'text/csv',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    const admin = await signIn('ada@asoatelier.test');
    const customer = await signIn('tunde@asoatelier.test');

    try {
      for (const id of ids)
        assert.equal((await collection.doc(id).get()).exists, false);
      assert.equal((await send(undefined, row('a'))).status, 401);
      assert.equal((await send(customer, row('a'))).status, 403);
      assert.equal((await collection.doc(ids[0]).get()).exists, false);
      const response = await send(admin, row('a'), row('b'));
      assert.equal(response.status, 201);
      assert.deepEqual(await response.json(), {
        imported: 2,
        ids: ids.slice(0, 2),
      });

      const before = await Promise.all(
        ids
          .slice(0, 2)
          .map(async (id) => (await collection.doc(id).get()).data()),
      );
      assert.equal(before[0].sku, `${prefix}-a`.toUpperCase());
      assert.equal(before[0].colours[0].sizes[2].count, 2);
      assert.equal(before[0].colours[0].price, 125);
      assert.equal((await send(admin, row('c'), row('a', '999'))).status, 409);
      assert.equal((await send(admin, row('c'), row('d', '-5'))).status, 400);
      assert.equal(
        (await send(admin, row('c', '125', 'unknown colour'))).status,
        400,
      );

      for (const id of ids.slice(2)) {
        assert.equal((await collection.doc(id).get()).exists, false);
      }
      for (const [i, id] of ids.slice(0, 2).entries()) {
        assert.deepEqual((await collection.doc(id).get()).data(), before[i]);
      }
    } finally {
      for (const id of ids) {
        const snapshot = await collection.doc(id).get();
        if (snapshot.exists && snapshot.data()?.name?.startsWith(owned.prefix))
          await owned.trackCreated(id);
      }
      await owned.cleanup();
    }
  },
);
