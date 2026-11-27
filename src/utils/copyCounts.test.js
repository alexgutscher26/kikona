import assert from 'node:assert/strict';
import test from 'node:test';

import { componentKeyForPath, getCopyCount, getCopyCounts, recordCopy } from './copyCounts.js';

const store = new Map();
globalThis.localStorage = {
  getItem: key => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: key => store.delete(key),
  clear: () => store.clear()
};

test('recordCopy counts per component and ignores empty keys', () => {
  recordCopy('Micro/WakeSlider');
  recordCopy('Micro/WakeSlider');
  recordCopy('Components/Stack');
  recordCopy('');
  assert.equal(getCopyCount('Micro/WakeSlider'), 2);
  assert.equal(getCopyCount('Components/Stack'), 1);
  assert.equal(getCopyCount('Missing/Thing'), 0);
  assert.deepEqual(getCopyCounts(), { 'Micro/WakeSlider': 2, 'Components/Stack': 1 });
});

test('componentKeyForPath resolves a component route to its metadata key', () => {
  assert.equal(componentKeyForPath('/micro/wake-slider'), 'Micro/WakeSlider');
  assert.equal(componentKeyForPath('/not-a-component'), null);
  assert.equal(componentKeyForPath(''), null);
});
