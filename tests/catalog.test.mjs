import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { root } from '../scripts/local-services.mjs';

const valid = `// @ts-check
export {};
/** @type {Product} */
const product = { name: 'Synthetic Tunic', category: 'Men', subcategory: ['Tops'], image: ['/home/products/cream-tunic.jpg'], description: 'Local fixture', featured: false, defaultColour: 'cream', colours: [{ colour: 'cream', price: 100, sizes: [{ id: 'm', count: 2 }] }] };
/** @type {ProductCategory} */ let category;
/** @type {ProductColour} */ let colour;
/** @type {Order} */ let order;
/** @type {Cart} */ let cart;
/** @type {CheckoutRequest} */ let checkout;
`;

for (const name of ['storefront', 'admin']) {
  test(`${name}: global JSDoc catalog, diagnostics, correction and missing module`, () => {
    const app = path.join(root, 'apps', name);
    const config = ts.readConfigFile(path.join(app, 'jsconfig.json'), ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, app, { allowJs: true });
    const catalog = path.join(root, 'packages/catalog/catalog.js');
    assert.ok(parsed.fileNames.some(file => path.resolve(file) === catalog));
    const probe = path.join(app, `catalog-probe-${process.pid}.js`);
    fs.writeFileSync(probe, '', { flag: 'wx' });
    let version = 0;
    const host = {
      ...ts.sys,
      useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
      getCompilationSettings: () => ({ ...parsed.options, allowJs: true, noEmit: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.Preserve }),
      getScriptFileNames: () => [...parsed.fileNames, probe],
      getScriptVersion: file => path.resolve(file) === probe ? String(version) : '0',
      getScriptSnapshot: file => fs.existsSync(file) ? ts.ScriptSnapshot.fromString(fs.readFileSync(file, 'utf8')) : undefined,
      getCurrentDirectory: () => app,
      getDefaultLibFileName: options => ts.getDefaultLibFilePath(options),
    };
    const service = ts.createLanguageService(host);
    const set = text => { fs.writeFileSync(probe, text); version++; };
    const diagnostics = () => service.getSemanticDiagnostics(probe).map(d => ({ code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, ' ') }));
    try {
      set(valid);
      assert.deepEqual(diagnostics(), [], 'All six domain types and a complete product must resolve');
      set(valid.replace("category: 'Men'", "category: 'Invalid'"));
      assert.ok(diagnostics().some(d => d.code === 2322), 'Invalid category must report TS2322');
      set(valid);
      assert.deepEqual(diagnostics(), [], 'Correction must remove the diagnostic');
      const completion = valid + '\nproduct.';
      set(completion);
      const fields = service.getCompletionsAtPosition(probe, completion.length, {}).entries.map(entry => entry.name);
      for (const field of ['name', 'category', 'colours', 'defaultColour']) assert.ok(fields.includes(field));
      set(valid + '\n/** @type {import("@aso-atelier/catalog/missing").Product} */ let missing;\n');
      assert.ok(diagnostics().some(d => d.code === 2307), 'Missing module must report TS2307');
    } finally {
      service.dispose();
      fs.unlinkSync(probe);
    }
    assert.equal(fs.existsSync(probe), false);
  });
}
