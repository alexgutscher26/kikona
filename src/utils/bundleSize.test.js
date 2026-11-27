import assert from 'node:assert/strict';
import test from 'node:test';

import { formatKb, getBundleKb } from './bundleSize.js';
import { bundleSizes } from '../constants/bundleSizes.js';

test('formatKb keeps small values precise and rounds large ones', () => {
  assert.equal(formatKb(4.25), '4.3 KB');
  assert.equal(formatKb(42.6), '43 KB');
  assert.equal(formatKb(2048), '2.0 MB');
  assert.equal(formatKb(null), '—');
  assert.equal(formatKb(0), '—');
});

test('getBundleKb only returns positive generated values', () => {
  const [name, size] = Object.entries(bundleSizes)[0] ?? [];
  if (name) assert.equal(getBundleKb(name), size);
  assert.equal(getBundleKb('NotARealComponent'), null);
});
