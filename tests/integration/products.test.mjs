import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCAL_ADMIN_ORIGIN,
  LOCAL_STOREFRONT_ORIGIN,
  initializeLocalTests,
  waitForLocalServices,
  signIn,
  jsonRequest,
  localFetch,
  temporaryProducts,
} from '../helpers/local.mjs';
import { productFixture } from '../helpers/products.mjs';
import { getAdminServices } from '../../packages/firebase-server/core.js';

await initializeLocalTests();
await waitForLocalServices();
const { db } = getAdminServices();
const origin = `${LOCAL_ADMIN_ORIGIN}/api/products`;

test(
  'product HTTP mutations authorize, validate complete state and preserve existing catalog',
  { timeout: 60000 },
  async (t) => {
    const before = (await db.collection('allProducts').get()).docs.map(
      (doc) => ({ id: doc.id, ...doc.data() })
    );
    const owned = temporaryProducts(db);
    const createProduct = async (body, token) => {
      const response = await jsonRequest(origin, {
        token,
        body: {
          ...body,
          name: body.name.startsWith(owned.prefix)
            ? body.name
            : `${owned.prefix} ${body.name}`,
        },
      });
      // Track even an unexpectedly successful denial test before asserting status.
      if (response.ok)
        await owned.trackCreated((await response.clone().json()).id);
      return response;
    };
    const administrator = await signIn('ada@asoatelier.test');
    const customer = await signIn('tunde@asoatelier.test');
    try {
      const original = await owned.create('original', {
        ...productFixture(),
        legacyNote: 'Preserve unknown metadata',
      });
      const originalData = (await original.get()).data();
      const patchUrl = `${origin}/by-id?docId=${original.id}`;
      await t.test(
        'anonymous, invalid-token and customer callers cannot create or update products',
        async () => {
          for (const [token, status] of [
            [undefined, 401],
            ['invalid-token', 401],
            [customer, 403],
          ]) {
            assert.equal(
              (await createProduct(productFixture(), token)).status,
              status
            );
            assert.equal(
              (
                await jsonRequest(patchUrl, {
                  method: 'PATCH',
                  token,
                  body: { name: `${owned.prefix} Unauthorized` },
                })
              ).status,
              status
            );
          }
          assert.deepEqual((await original.get()).data(), originalData);
          assert.equal(
            (await db.collection('allProducts').get()).size,
            before.length + 1
          );
        }
      );
      await t.test(
        'partial updates preserve metadata, images, colours and stock while sanitizing rich text',
        async () => {
          const response = await jsonRequest(patchUrl, {
            method: 'PATCH',
            token: administrator,
            body: {
              description:
                '<p onclick="evil()">Safe <strong>formatting</strong></p><script>evil()</script>',
            },
          });
          assert.equal(response.status, 200);
          const changed = (await original.get()).data();
          assert.equal(changed.legacyNote, originalData.legacyNote);
          assert.deepEqual(changed.colours, originalData.colours);
          assert.deepEqual(changed.image, originalData.image);
          assert.equal(
            changed.description,
            '<p>Safe <strong>formatting</strong></p>'
          );
        }
      );
      await t.test(
        'concurrent partial updates preserve independently changed fields',
        async () => {
          const name = `${owned.prefix} Concurrent update`;
          const responses = await Promise.all([
            jsonRequest(patchUrl, {
              method: 'PATCH',
              token: administrator,
              body: { name },
            }),
            jsonRequest(patchUrl, {
              method: 'PATCH',
              token: administrator,
              body: { featured: true },
            }),
          ]);
          for (const response of responses) assert.equal(response.status, 200);
          const changed = (await original.get()).data();
          assert.equal(changed.name, name);
          assert.equal(changed.featured, true);
          assert.equal(changed.legacyNote, originalData.legacyNote);
          assert.deepEqual(changed.colours, originalData.colours);
        }
      );
      await t.test(
        'invalid updates and unknown colour references leave the product unchanged',
        async () => {
          const beforeUpdate = (await original.get()).data();
          for (const body of [
            { defaultColour: 'missing' },
            { category: 'Accessories' },
            { 'colours.0.price': -1 },
            { id: 'replacement' },
            {},
          ]) {
            assert.equal(
              (
                await jsonRequest(patchUrl, {
                  method: 'PATCH',
                  token: administrator,
                  body,
                })
              ).status,
              400
            );
          }
          const invalid = productFixture();
          invalid.colours[0].colour = 'missing';
          invalid.defaultColour = 'missing';
          assert.equal(
            (await createProduct(invalid, administrator)).status,
            400
          );
          assert.deepEqual((await original.get()).data(), beforeUpdate);
          assert.equal(
            (
              await jsonRequest(
                `${origin}/by-id?docId=${owned.prefix}-missing`,
                {
                  method: 'PATCH',
                  token: administrator,
                  body: { featured: true },
                }
              )
            ).status,
            404
          );
        }
      );
      await t.test(
        'standard, sold-out, one-size, matching and grouped garments round-trip through both apps',
        async () => {
          for (const id of [
            'seed-cream-tunic',
            'seed-archive-tunic',
            'seed-brass-cuff',
            'seed-archive-cuff',
            'seed-mother-daughter',
            'seed-sunday-set',
          ]) {
            const product = productFixture(id);
            product.name = `${owned.prefix} ${product.name}`;
            const response = await createProduct(product, administrator);
            assert.equal(response.status, 200, id);
            const { id: createdId } = await response.json();
            const ref = await owned.trackCreated(createdId);
            assert.equal(
              (
                await jsonRequest(`${origin}/by-id?docId=${createdId}`, {
                  method: 'PATCH',
                  token: administrator,
                  body: { featured: true },
                })
              ).status,
              200
            );
            const shopResponse = await localFetch(
              `${LOCAL_STOREFRONT_ORIGIN}/api/get-collection/by-id?docId=${createdId}`
            );
            assert.equal(shopResponse.status, 200);
            const actual = (await shopResponse.json()).primaryProduct;
            assert.deepEqual(actual.colours, product.colours);
            assert.deepEqual(actual.subcategory, product.subcategory);
            assert.equal(actual.featured, true);
            assert.deepEqual((await ref.get()).data().image, product.image);
          }
        }
      );
      await t.test(
        'JSON limits apply to chunked requests, malformed UTF-8 and invalid media types',
        async () => {
          const body = new ReadableStream({
            start(controller) {
              controller.enqueue(new Uint8Array(256 * 1024 + 1));
              controller.close();
            },
          });
          assert.equal(
            (
              await localFetch(origin, {
                method: 'POST',
                duplex: 'half',
                body,
                headers: {
                  Authorization: `Bearer ${administrator}`,
                  'Content-Type': 'application/json',
                },
              })
            ).status,
            413
          );
          for (const [body, type, status] of [
            ['{', 'application/json', 400],
            [new Uint8Array([0xff]), 'application/json', 400],
            ['{}', 'text/plain', 415],
          ]) {
            assert.equal(
              (
                await localFetch(origin, {
                  method: 'POST',
                  body,
                  headers: {
                    Authorization: `Bearer ${administrator}`,
                    'Content-Type': type,
                  },
                })
              ).status,
              status
            );
          }
          const response = await localFetch(
            `${LOCAL_STOREFRONT_ORIGIN}/images/product-placeholder.svg`
          );
          assert.equal(response.status, 200);
          assert.match(await response.text(), /Image pending/);
        }
      );
    } finally {
      await owned.cleanup();
      const after = (await db.collection('allProducts').get()).docs.map(
        (doc) => ({ id: doc.id, ...doc.data() })
      );
      assert.deepEqual(
        after,
        before,
        'Every pre-existing catalog document must remain identical'
      );
    }
  }
);
