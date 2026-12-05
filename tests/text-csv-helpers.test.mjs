import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { escapeHtmlText } from '../packages/catalog/rich-text.mjs';
import { csvRow, csvDocument } from './helpers/csv.mjs';
import {
  LOCAL_ADMIN_ORIGIN, LOCAL_STOREFRONT_ORIGIN,
  localFetch, waitForLocalServices,
} from './helpers/local.mjs';

test('escaped text round-trips as text without creating HTML elements', () => {
  const text = 'Àṣọ 🧵 <script>bad()</script> & <img src=x> "quoted" \'single\'\nline';
  const dom = new JSDOM(`<main>${escapeHtmlText(text)}</main>`);
  try {
    const element = dom.window.document.querySelector('main');
    assert.equal(element.textContent, text);
    assert.equal(element.childElementCount, 0);
    assert.equal(escapeHtmlText('&lt;'), '&amp;lt;');
    assert.equal(escapeHtmlText(''), '');
  } finally {
    dom.window.close();
  }
});

test('text encoding rejects non-string values instead of coercing them', () => {
  for (const value of [null, undefined, 0, false, {}, []]) {
    assert.throws(() => escapeHtmlText(value), TypeError);
  }
});

test('CSV cells preserve quoting, whitespace, Unicode and empty values', () => {
  const cells = Object.freeze(['Café 🧵', 'blue,red', 'say "hello"', 'a\nb', ' padded ', '', null, undefined]);
  assert.equal(
    csvRow(cells),
    'Café 🧵,"blue,red","say ""hello""","a\nb"," padded ","","",""'
  );
  assert.equal(csvDocument('value', [csvRow([''])]), 'value\n""');
});

test('CSV assembly preserves raw records and supports BOM and CRLF', () => {
  const rows = Object.freeze([csvRow(['blue,red', 0]), '"unfinished']);
  assert.equal(
    csvDocument('label,quantity', rows, { lineEnding: '\r\n', bom: true }),
    '\uFEFFlabel,quantity\r\n"blue,red",0\r\n"unfinished'
  );
  assert.equal(csvDocument('label,quantity'), 'label,quantity');
  assert.equal(csvRow([-1, 1.5, '1e3', NaN, false]), '-1,1.5,1e3,NaN,false');
});

test('shared origins retain loopback restrictions and readiness behavior', async (t) => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url);
    return new Response('ready');
  });
  await localFetch(`${LOCAL_ADMIN_ORIGIN}/probe`);
  await localFetch(`${LOCAL_STOREFRONT_ORIGIN}/probe`);
  await waitForLocalServices();
  assert.deepEqual(urls, [
    'http://127.0.0.1:3001/probe', 'http://127.0.0.1:3000/probe',
    'http://127.0.0.1:3000/', 'http://127.0.0.1:3001/',
  ]);
  for (const url of ['https://127.0.0.1:3001/', 'http://localhost:3001/', 'http://127.0.0.1:3002/']) {
    assert.throws(() => localFetch(url));
  }
  assert.equal(urls.length, 4);
});
