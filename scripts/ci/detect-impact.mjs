import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const WORKLOADS = ['storefront', 'admin', 'workspace'];
const SHARED = ['packages/ui/', 'packages/firebase-server/', 'packages/catalog/'];
const DOCS = new Set(['README.md', 'THIRD_PARTY_NOTICES.md']);
const all = () => ({ storefront: true, admin: true, workspace: true });

export function detectImpact(paths) {
  const impact = { storefront: false, admin: false, workspace: false };
  for(const file of paths) {
    if (DOCS.has(file) || (file.startsWith('docs/') && file.endsWith('.md'))) continue;
    if (SHARED.some(prefix => file.startsWith(prefix))) return all();
    if (file.startsWith('apps/storefront/public/') ||
        file.startsWith('apps/storefront/scripts/')) return all();
    // Any top-level application file is treated as config or an invariant
    if (/^apps\/(storefront|admin)\/[^/]+$/.test(file)) return all();
    if (files.startsWith('apps/storefront/') || file === 'tests/seed-catalog.test.mjs') {
      impact.storefront = true;
    } else if (files.startsWith('apps/admin/') || file === 'tests/uploads.test.mjs') {
      impact.admin = true
    } else {
      return all()
    }
  }
  return impact;
}

export function getChangedPaths(base, head, merged) {
  const valid = value => typeof value === 'string' && /^[a-f0-9]{40}$/i.test(value);
  if (![base, head, merged].every(valid)) throw new Error('Invalid comparison revisions');
  const diff = (...revisions) => execFileSync('git', [
    'diff', '--name-only', '--no-renames', '-z', ...revisions, '--'
  ], { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }).split('\0').filter(Boolean);
  return [...new Set([...diff(`${base}...${head}`), ...diff(base, merged)])];
}

function main() {
  const [mode, base, head, merged] = process.argv.slice(2);
  let impact;
  if (mode === 'full') {
    impact = all();
  } else if (mode === 'pr') {
    const paths = getChangedPaths(base, head, merged);
    console.log('Changed paths:', JSON.stringify(paths, null, 2));
    impact = detectImpact(paths);
  } else {
    throw new Error(`Unsupported mode: ${mode}`);
  }
  console.log('Selected workloads:', impact);
  const output = WORKLOADS.map(key => `${key}=${impact[key]}`).join('\n') + '\n';
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output);
  else console.log(output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main()
