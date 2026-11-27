import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import {
  getSavedComponents,
  mergeSavedComponents,
  parseFavoritesFile,
  serializeFavorites,
  setSavedComponents
} from './favorites.js';

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage();
  globalThis.window = { dispatchEvent: () => {} };
});

afterEach(() => {
  delete globalThis.localStorage;
  delete globalThis.window;
});

test('serializes a versioned JSON backup with an export date', () => {
  const json = JSON.parse(serializeFavorites(['Backgrounds/Silk', 42], new Date('2026-11-27T10:00:00Z')));
  assert.equal(json.app, 'kinora');
  assert.equal(json.version, 1);
  assert.equal(json.exportedAt, '2026-11-27T10:00:00.000Z');
  assert.deepEqual(json.components, ['Backgrounds/Silk']);
});

test('parses both the current object format and a legacy array', () => {
  assert.deepEqual(parseFavoritesFile('{"components":["Backgrounds/Silk","Backgrounds/Silk","nope"]}'), {
    components: ['Backgrounds/Silk'],
    skipped: 2
  });
  assert.deepEqual(parseFavoritesFile('["Components/ModelViewer"]'), {
    components: ['Components/ModelViewer'],
    skipped: 0
  });
  assert.throws(() => parseFavoritesFile('{'), /valid JSON/);
  assert.throws(() => parseFavoritesFile('{"version":1}'), /components list/);
});

test('merges imported keys into the local list without duplicates', () => {
  localStorage.setItem('savedComponents', JSON.stringify(['Backgrounds/Silk']));
  const next = mergeSavedComponents(['Backgrounds/Silk', 'Components/ModelViewer']);
  assert.deepEqual(next, ['Backgrounds/Silk', 'Components/ModelViewer']);
  assert.deepEqual(getSavedComponents(), next);
});

test('setSavedComponents replaces the list and removes duplicates', () => {
  localStorage.setItem('savedComponents', JSON.stringify(['Old/One']));
  assert.deepEqual(setSavedComponents(['Backgrounds/Silk', 'Backgrounds/Silk', 7]), ['Backgrounds/Silk']);
  assert.deepEqual(getSavedComponents(), ['Backgrounds/Silk']);
});
