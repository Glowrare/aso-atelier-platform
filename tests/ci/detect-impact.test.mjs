import test from 'node:test';
import assert from 'node:assert/strict';
import { detectImpact, getChangedPaths } from '../../scripts/ci/detect-impact.mjs';

const NONE = { storefront: false, admin: false, workspace: false };
const STORE = { ...NONE, storefront: true};
const ADMIN = { ...NONE, admin: true};
const BOTH = { ...STORE, admin: true};
const ALL = { ...BOTH, workspace: true};

const CASES = [
  ['storefront isolation', ['apps/storefront/components/Header.jsx'], STORE],
  ['admin isolation', ['apps/admin/components/ui/StyledButton.jsx'], ADMIN],
  ['both apps', ['apps/storefront/app/page.jsx', 'apps/admin/app/page.jsx'], BOTH],
  ['shared UI', ['packages/ui/src/Button.jsx'], ALL],
  ['shared Firebase', ['packages/firebase-server/package.json'], ALL],
  ['shared catalog', ['packages/catalog/catalog.js'], ALL],
  ['root manifest', ['package.json'], ALL],
  ['workspace config', ['pnpm-workspace.yaml'], ALL],
  ['vitest config', ['vitest.config.mjs'], ALL],
  ['admin manifest', ['apps/admin/package.json'], ALL],
  ['storefront aliases', ['apps/storefront/jsconfig.json'], ALL],
  ['CI workflow', ['.github/workflows/monorepo-ci.yml'], ALL],
  ['unknown path', ['unknown/new-config.js'], ALL],
  ['documentation only', ['README.md', 'docs/development.md'], NONE],
  ['docs plus source', ['README.md', 'apps/storefront/app/page.jsx'], STORE],
  ['shared plus app', ['apps/admin/app/page.jsx', 'packages/ui/src/Button.jsx'], ALL],
  ['seed test', ['tests/seed-catalog.test.mjs'], STORE],
  ['upload test', ['tests/uploads.test.mjs'], ADMIN],
  ['cross-app assets', ['apps/storefront/public/home/products/item.jpg'], ALL],
  ['seed script', ['apps/storefront/scripts/seed.mjs'], ALL],
  ['move between apps', ['apps/storefront/lib/old.js', 'apps/admin/lib/new.js'], BOTH],
  ['empty diff', [], NONE],
  ['lockfile', ['pnpm-lock.yaml'], ALL],
]

for (const [name, paths, expected] of CASES) {
  test(name, () =>  assert.deepEqual(detectImpact(paths), expected));
}

test('malformed revisions fail closed', () => {
  assert.throws(() => getChangedPaths('', 'invalid', ''), /Invalid comparison revisions/);
});
