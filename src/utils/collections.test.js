import assert from 'node:assert/strict';
import test from 'node:test';

import { collections, getCollection } from '../constants/collections.js';
import { componentMetadata } from '../constants/Information.js';

test('every curated collection points at visible components', () => {
  assert.ok(collections.length >= 3);
  const seen = new Set();
  for (const collection of collections) {
    assert.match(collection.slug, /^[a-z0-9-]+$/);
    assert.ok(!seen.has(collection.slug), `duplicate slug ${collection.slug}`);
    seen.add(collection.slug);
    assert.ok(collection.keys.length >= 6, `${collection.slug} needs a useful set`);
    for (const key of collection.keys) {
      assert.ok(componentMetadata[key], `${collection.slug} references missing ${key}`);
      assert.ok(!componentMetadata[key].hidden, `${collection.slug} references hidden ${key}`);
    }
  }
});

test('getCollection resolves by slug only', () => {
  assert.equal(getCollection('starter-pack')?.title, 'Starter pack');
  assert.equal(getCollection('nope'), null);
});
