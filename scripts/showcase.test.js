import assert from 'node:assert/strict';
import test from 'node:test';

import { checkShowcase, validateShowcaseEntry } from './showcaseData.js';

const options = {
  componentNames: new Set(['Silk', 'CountUp']),
  imageExists: () => true
};

const valid = {
  name: 'Ada',
  url: 'https://example.com',
  using: '<Silk />',
  image: '/assets/showcase/showcase-ada.webp'
};

test('accepts a complete showcase entry', () => {
  assert.deepEqual(validateShowcaseEntry(valid, options), []);
});

test('allows an explicitly marked legacy entry to name a removed component', () => {
  assert.deepEqual(validateShowcaseEntry({ ...valid, using: '<Removed />', legacy: true }, options), []);
});

test('rejects unknown components, bad URLs and missing screenshots', () => {
  assert.match(validateShowcaseEntry({ ...valid, using: '<Nope />' }, options).join(' '), /existing component/);
  assert.match(validateShowcaseEntry({ ...valid, url: 'javascript:alert(1)' }, options).join(' '), /http\(s\)/);
  assert.match(
    validateShowcaseEntry(
      { ...valid, image: '/assets/showcase/nope.webp' },
      { ...options, imageExists: () => false }
    ).join(' '),
    /existing/
  );
});

test('flags duplicate project URLs', () => {
  const errors = checkShowcase([valid, { ...valid, name: 'Grace' }], options);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /already in the showcase/);
});
