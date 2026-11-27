import assert from 'node:assert/strict';
import test from 'node:test';

import { buildKitSharePath, buildKitShareUrl, KIT_SHARE_LIMIT, normalizeKitItems, parseKitSearch } from './kitShare.js';

test('builds a stable share path and keeps the variant', () => {
  assert.equal(
    buildKitSharePath(['Backgrounds/Silk', 'Components/ModelViewer'], 'JS-TW'),
    '/kit?items=Backgrounds%2FSilk%2CComponents%2FModelViewer&variant=JS-TW'
  );
  assert.equal(buildKitSharePath([], 'nope'), '/kit?variant=TS-TW');
});

test('builds an absolute URL without a double slash', () => {
  assert.equal(
    buildKitShareUrl(['Backgrounds/Silk'], 'TS-TW', 'https://kinora.dev/'),
    'https://kinora.dev/kit?items=Backgrounds%2FSilk&variant=TS-TW'
  );
});

test('parses shared items, drops duplicates and invalid keys, and falls back on unknown variants', () => {
  assert.deepEqual(parseKitSearch('?items=Backgrounds%2FSilk,Backgrounds%2FSilk,not-a-key&variant=TS-CSS'), {
    items: ['Backgrounds/Silk'],
    variant: 'TS-CSS'
  });
  assert.deepEqual(parseKitSearch(''), { items: [], variant: 'TS-TW' });
  assert.deepEqual(parseKitSearch('?items=Backgrounds%2FSilk&variant=BOGUS'), {
    items: ['Backgrounds/Silk'],
    variant: 'TS-TW'
  });
});

test('caps shares at the URL-friendly limit', () => {
  const keys = Array.from({ length: KIT_SHARE_LIMIT + 5 }, (_, index) => `Components/Component${index}`);
  assert.equal(normalizeKitItems(keys).length, KIT_SHARE_LIMIT);
});
