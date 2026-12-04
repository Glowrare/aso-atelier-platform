import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { root } from '../scripts/local-services.mjs';

test('independent private apps link the shared catalog package and retain aliases', () => {
  const catalog = path.join(root, 'packages/catalog/catalog.js');
  for (const name of ['storefront', 'admin']) {
    const app = path.join(root, 'apps', name);
    const pkg = JSON.parse(fs.readFileSync(path.join(app, 'package.json')));
    const config = JSON.parse(fs.readFileSync(path.join(app, 'jsconfig.json')));
    assert.equal(pkg.name, `@aso-atelier/${name}`);
    assert.equal(pkg.private, true);
    assert.equal(pkg.dependencies['@aso-atelier/catalog'], 'workspace:*');
    assert.equal(
      fs.realpathSync(
        path.join(app, 'node_modules/@aso-atelier/catalog/catalog.js')
      ),
      catalog
    );
    assert.deepEqual(config.compilerOptions.paths, { '@/*': ['./*'] });
    assert.ok(
      config.include.some((file) => path.resolve(app, file) === catalog)
    );
    assert.equal(fs.existsSync(path.join(app, 'package-lock.json')), false);
  }
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, 'packages/catalog/package.json'))
  );
  assert.equal(pkg.private, true);
  assert.equal(pkg.main, undefined);
  assert.equal(pkg.exports['./validation'], './validation.mjs');
  assert.ok(fs.existsSync(path.join(root, 'pnpm-lock.yaml')));
  assert.equal(fs.existsSync(path.join(root, 'package-lock.json')), false);
});
