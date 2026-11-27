import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import {
  getAccountSession,
  mergeFavorites,
  pullFavorites,
  pushFavorites,
  signIn,
  signOut,
  syncFavorites
} from './accountSync.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  delete globalThis.window;
});

const mockFetch = handler => {
  globalThis.fetch = async (url, options) => handler(url, options);
};

const response = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

test('merges local and remote favorites in order without duplicates', () => {
  assert.deepEqual(mergeFavorites(['Backgrounds/Silk'], ['Backgrounds/Silk', 'Components/ModelViewer']), [
    'Backgrounds/Silk',
    'Components/ModelViewer'
  ]);
});

test('drops invalid values and handles missing lists', () => {
  assert.deepEqual(mergeFavorites(null, ['nope', 'Components/ModelViewer', null]), ['Components/ModelViewer']);
  assert.deepEqual(mergeFavorites(), []);
});

test('reads the session, pulls and pushes favorites', async () => {
  mockFetch(async (url, options) => {
    if (url === '/api/auth/session') return response({ signedIn: true, login: 'ada' });
    if (url === '/api/favorites' && !options) return response({ components: ['Backgrounds/Silk'] });
    return response({ components: ['Backgrounds/Silk'] });
  });

  assert.deepEqual(await getAccountSession(), { signedIn: true, login: 'ada' });
  assert.deepEqual(await pullFavorites(), ['Backgrounds/Silk']);
  assert.equal(await pushFavorites(['Backgrounds/Silk']), undefined);
});

test('sync merges both sides and writes only when needed', async () => {
  let puts = 0;
  mockFetch(async (url, options) => {
    if (options?.method === 'PUT') {
      puts += 1;
      return response({ components: JSON.parse(options.body).components });
    }
    return response({ components: ['Components/ModelViewer'] });
  });

  assert.deepEqual(await syncFavorites(['Backgrounds/Silk']), ['Backgrounds/Silk', 'Components/ModelViewer']);
  assert.equal(puts, 1);
});

test('surfaces server errors and signs out', async () => {
  mockFetch(async () => response({ error: 'Sign in first.' }, 401));
  await assert.rejects(getAccountSession, /Sign in first/);

  mockFetch(async () => response({ signedIn: false }));
  assert.deepEqual(await signOut(), { signedIn: false });
});

test('starts the GitHub OAuth redirect', () => {
  let destination = '';
  globalThis.window = { location: { assign: value => (destination = value) } };
  signIn();
  assert.equal(destination, '/api/auth/github');
});
