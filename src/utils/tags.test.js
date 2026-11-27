import assert from 'node:assert/strict';
import test from 'node:test';

import { collectTags, tagsFor } from './tags.js';

test('tagsFor merges curated tags with tags derived from the description', () => {
  const tags = tagsFor({
    name: 'BlobCursor',
    description: 'Liquid metal blob cursor that stretches and bursts, with a canvas glow.',
    tags: ['metal']
  });
  assert.ok(tags.includes('metal'), 'keeps the curated tag');
  assert.ok(tags.includes('cursor'));
  assert.ok(tags.includes('canvas'));
  assert.equal(new Set(tags).size, tags.length, 'no duplicates');
});

test('tagsFor does not invent tags for unrelated copy', () => {
  assert.deepEqual(tagsFor({ name: 'Counter', description: 'A number that counts up.' }), []);
  assert.deepEqual(tagsFor(null), []);
});

test('collectTags counts and orders by frequency, then name', () => {
  const result = collectTags([
    { tags: ['text', 'scroll'] },
    { tags: ['text'] },
    { tags: ['canvas', 'scroll'] }
  ]);
  assert.deepEqual(result, [
    { tag: 'scroll', count: 2 },
    { tag: 'text', count: 2 },
    { tag: 'canvas', count: 1 }
  ]);
});
