import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { prepareLocalEnvironment } from '../../scripts/firebase-test-environment.mjs';

await prepareLocalEnvironment();

test('unavailable Firestore returns a controlled denial without remote fallback', { timeout: 15000 }, async () => {
  const response = await fetch('http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'tunde@asoatelier.test', password: 'Atelier#2026', returnSecureToken: true }), signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  const token = (await response.json()).idToken;
  // Confine the failure probe to a child. Leave real emulators untouched and never print its token.
  const source = `import fs from 'node:fs'; import net from 'node:net';
    import {verifyIdentity,lookupAdministrator} from './packages/firebase-server/core.js';
    import {POST} from './apps/storefront/app/api/profile/update/route.js';
    const token = fs.readFileSync(0,'utf8');
    const identity = await verifyIdentity(token);
    let remote=false, attempts=0; const targets=[];
    net.Socket.prototype.connect = function(...args) {
      const options = Array.isArray(args[0]) ? args[0][0] : args[0];
      targets.push({host:options?.host,port:options?.port,type:typeof options});
      if(typeof options!=='object' || !['127.0.0.1','localhost','::1'].includes(options.host)) remote=true;
      attempts++;
      queueMicrotask(()=>this.destroy(Object.assign(new Error('Synthetic local connection refusal'),{code:'ECONNREFUSED'})));
      return this;
    };
    const request = new Request('http://127.0.0.1/api/profile/update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({userId:identity.uid,firstName:'Never',lastName:'Written'})});
    const [lookup, response] = await Promise.all([lookupAdministrator(identity).catch(e=>e),POST(request)]);
    process.stdout.write(JSON.stringify({code:lookup.code,message:lookup.message,status:response.status,remote,attempts,targets}));
    process.exit(lookup.code==='unavailable'&&response.status===503&&!remote&&attempts>0?0:3);`;
  const result = spawnSync(process.execPath, ['--conditions=react-server', '--input-type=module', '-e', source], {
    cwd: new URL('../..', import.meta.url), env: process.env, input: token, encoding: 'utf8', timeout: 12000 });
  assert.equal(result.status, 0, result.stdout || 'Expected controlled local-only service failure');
  const outcome = JSON.parse(result.stdout);
  assert.equal(outcome.code, 'unavailable');
  assert.equal(outcome.remote, false);
  assert.ok(!outcome.message.includes(token));
});
