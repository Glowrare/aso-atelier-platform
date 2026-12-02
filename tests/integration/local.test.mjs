import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, assertLocalEmulators, appLocalEnvironment } from '../../scripts/local-services.mjs';

// Never read original environment files or use inherited service credentials.
for (const key of Object.keys(process.env)) if (/^(NEXT_PUBLIC_|FIREBASE_|R2_|STRIPE_|GOOGLE_|GCLOUD_|CLOUDSDK_)/.test(key)) delete process.env[key];
Object.assign(process.env, await appLocalEnvironment('storefront'), await appLocalEnvironment('admin'));
await assertLocalEmulators();

async function localFetch(url, options = {}) {
  const target = new URL(url);
  assert.equal(target.protocol, 'http:');
  assert.equal(target.hostname, '127.0.0.1');
  assert.ok(['3000','3001','9199','9200'].includes(target.port));
  return fetch(url, { signal: AbortSignal.timeout(20000), ...options });
}

test('representative routes respond independently with the correct application metadata', async () => {
  for (const [port, title, routes] of [[3000,'Aso Atelier',['/','/about-us','/collections','/cart','/login']],[3001,'Admin Portal',['/','/login','/manage-products','/manage-products/add','/manage-products/edit/seed-cream-tunic']]]) {
    for (const route of routes) {
      const response = await localFetch(`http://127.0.0.1:${port}${route}`);
      assert.equal(response.status,200,`${port}${route}`);
      assert.ok((await response.text()).includes(title));
    }
  }
  assert.equal((await localFetch('http://127.0.0.1:3001/about-us')).status,404);
  const custom = await localFetch('http://127.0.0.1:3000/aso-custom');
  assert.equal(custom.status,200);
  assert.ok((await custom.text()).includes('Made to order'));
});

test('both applications retrieve the same seeded product IDs', async () => {
  const responses = await Promise.all([localFetch('http://127.0.0.1:3000/api/get-collection'),localFetch('http://127.0.0.1:3001/api/products')]);
  for (const response of responses) assert.equal(response.status,200);
  const [shop,admin] = await Promise.all(responses.map(response=>response.json()));
  assert.equal(shop.filter(product=>product.id.startsWith('seed-')).length,60);
  assert.deepEqual(shop.map(product=>product.id).sort(),admin.map(product=>product.id).sort());
  const response = await localFetch('http://127.0.0.1:3000/api/get-collection/by-id?docId=seed-cream-tunic');
  assert.equal(response.status,200);
  assert.equal((await response.json()).primaryProduct.name,'Cream Tunic');
});

test('synthetic administrator can sign in to the dedicated Auth emulator', async () => {
  const response = await localFetch('http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email:'ada@asoatelier.test',password:'Atelier#2026',returnSecureToken:true}),
  });
  assert.equal(response.status,200);
  assert.ok((await response.json()).idToken); // Never log or persist authentication tokens.
});

test('actual admin storage utility uploads and reads a synthetic local image', async () => {
  assert.equal((await localFetch('http://127.0.0.1:9200/minio/health/live')).status,200);
  const {uploadProductImage} = await import(pathToFileURL(path.join(root,'apps/admin/lib/storage/object-store.js')).href);
  const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  const url=await uploadProductImage(image,'products/integration-synthetic.png','image/png');
  assert.equal(url,'http://127.0.0.1:9200/aso-atelier-local/products/integration-synthetic.png');
  const response=await localFetch(url);
  assert.equal(response.status,200);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),image);
  const bucket=process.env.R2_BUCKET;
  try {
    delete process.env.R2_BUCKET;
    await assert.rejects(uploadProductImage(image,'never-written.png','image/png'),/Object storage is not configured/);
  } finally {process.env.R2_BUCKET=bucket;}
});

test('upload authorization, malformed input and missing/nonexistent products are rejected', async () => {
  const uploadUrl = 'http://127.0.0.1:3001/api/uploads';
  assert.equal((await localFetch(uploadUrl, { method: 'POST', body: new FormData() })).status, 401);
  let adminToken;
  for (const email of ['tunde@asoatelier.test', 'ada@asoatelier.test']) {
    const signIn = await localFetch('http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Atelier#2026', returnSecureToken: true }),
    });
    assert.equal(signIn.status, 200);
    const token = (await signIn.json()).idToken;
    if (email.startsWith('tunde@')) {
      assert.equal((await localFetch(uploadUrl, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: new FormData(),
      })).status, 403);
    } else adminToken = token;
  }
  const invalid=await localFetch(uploadUrl,{
    method:'POST',headers:{Authorization:`Bearer ${adminToken}`},body:new FormData(),
  });
  assert.equal(invalid.status,400);
  assert.equal((await invalid.json()).error,'No image file provided');
  assert.equal((await localFetch('http://127.0.0.1:3001/api/products/by-id')).status,400);
  assert.equal((await localFetch('http://127.0.0.1:3001/api/products/by-id?docId=seed-does-not-exist')).status,404);
});

test('administrative mutations require separate server authorization remediation', {skip:'Pre-existing mutation routes do not verify server-side identity/roles; no mutation is attempted through that gap'}, () => {});
