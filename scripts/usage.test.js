import assert from 'node:assert/strict';
import test from 'node:test';

import { handleUsage } from '../worker/usage.js';

const ENV = { APP_ORIGIN: 'https://kinora.dev', DB: {} };

const db = views => ({
  prepare: () => ({
    bind: () => ({
      first: async () => ({ views }),
      run: async () => {}
    })
  })
});

test('reports a missing D1 binding instead of failing', async () => {
  const request = new Request('https://kinora.dev/api/usage?path=/backgrounds/silk');
  const response = await handleUsage(request, { APP_ORIGIN: ENV.APP_ORIGIN }, new URL(request.url));
  assert.equal(response.status, 503);
});

test('returns aggregate views for a known component', async () => {
  const request = new Request('https://kinora.dev/api/usage?path=/backgrounds/silk');
  const response = await handleUsage(request, { ...ENV, DB: db(17) }, new URL(request.url));
  assert.deepEqual(await response.json(), { path: '/backgrounds/silk', views: 17 });
});

test('rejects unknown components and foreign writes', async () => {
  const unknown = new Request('https://kinora.dev/api/usage?path=/not-a/component');
  assert.equal((await handleUsage(unknown, { ...ENV, DB: db(1) }, new URL(unknown.url))).status, 400);

  const foreign = new Request('https://kinora.dev/api/usage', {
    method: 'POST',
    headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: '/backgrounds/silk' })
  });
  assert.equal((await handleUsage(foreign, { ...ENV, DB: db(1) }, new URL(foreign.url))).status, 403);
});
