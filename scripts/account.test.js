import assert from 'node:assert/strict';
import test from 'node:test';

import { createSession, handleAccount, verifySession } from '../worker/account.js';

const ENV = {
  APP_ORIGIN: 'https://kinora.dev',
  GITHUB_CLIENT_ID: 'client',
  GITHUB_CLIENT_SECRET: 'secret',
  SESSION_SECRET: 'a'.repeat(32),
  DB: {}
};

const sessionCookie = async (env = ENV, id = '42') =>
  `kinora_session=${await createSession({ id, login: 'ada' }, env.SESSION_SECRET)}`;

test('session tokens survive a round trip and reject tampering and expiry', async () => {
  const token = await createSession({ id: 42, login: 'ada' }, ENV.SESSION_SECRET);
  assert.deepEqual(await verifySession(token, ENV.SESSION_SECRET), { id: '42', login: 'ada' });
  assert.equal(await verifySession(`${token}x`, ENV.SESSION_SECRET), null);
  assert.equal(await verifySession(token, 'b'.repeat(32)), null);
  assert.equal(
    await verifySession(
      await createSession({ id: 42, login: 'ada' }, ENV.SESSION_SECRET, Date.now() - 40 * 86400_000),
      ENV.SESSION_SECRET
    ),
    null
  );
});

test('account routes report when the optional D1 setup is missing', async () => {
  const response = await handleAccount(
    new Request('https://kinora.dev/api/auth/session'),
    { APP_ORIGIN: 'https://kinora.dev' },
    new URL('https://kinora.dev/api/auth/session')
  );
  assert.equal(response.status, 503);
  assert.equal((await response.json()).configured, false);
});

test('session endpoint reads the signed cookie', async () => {
  const request = new Request('https://kinora.dev/api/auth/session', {
    headers: { Cookie: await sessionCookie() }
  });
  const response = await handleAccount(request, ENV, new URL(request.url));
  assert.deepEqual(await response.json(), { signedIn: true, login: 'ada' });
});

test('favorites endpoint returns the signed-in user’s keys from D1', async () => {
  const env = {
    ...ENV,
    DB: {
      prepare: () => ({
        bind: () => ({
          all: async () => ({ results: [{ component_key: 'Backgrounds/Silk' }] })
        })
      })
    }
  };
  const request = new Request('https://kinora.dev/api/favorites', {
    headers: { Cookie: await sessionCookie(env) }
  });
  const response = await handleAccount(request, env, new URL(request.url));
  assert.deepEqual(await response.json(), { components: ['Backgrounds/Silk'] });
});

test('favorites writes validate keys and reject foreign origins', async () => {
  const writes = [];
  const env = {
    ...ENV,
    DB: {
      prepare: sql => ({
        bind: (...args) => ({
          run: async () => writes.push([sql, ...args])
        })
      }),
      batch: async statements => statements
    }
  };
  const body = JSON.stringify({ components: ['Backgrounds/Silk', 'bad key'] });
  const badOrigin = await handleAccount(
    new Request('https://kinora.dev/api/favorites', {
      method: 'PUT',
      headers: { Origin: 'https://evil.example', Cookie: await sessionCookie(env), 'Content-Type': 'application/json' },
      body
    }),
    env,
    new URL('https://kinora.dev/api/favorites')
  );
  assert.equal(badOrigin.status, 403);

  const response = await handleAccount(
    new Request('https://kinora.dev/api/favorites', {
      method: 'PUT',
      headers: { Origin: ENV.APP_ORIGIN, Cookie: await sessionCookie(env), 'Content-Type': 'application/json' },
      body
    }),
    env,
    new URL('https://kinora.dev/api/favorites')
  );
  assert.deepEqual(await response.json(), { components: ['Backgrounds/Silk'] });
});
