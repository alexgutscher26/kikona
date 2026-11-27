import assert from 'node:assert/strict';
import test from 'node:test';
import { handlePublicApi, resetPublicApiCache } from '../worker/api.js';

const catalogue = {
  version: 1,
  components: [
    {
      name: 'Silk',
      title: 'Silk',
      slug: 'silk',
      path: '/backgrounds/silk',
      docsUrl: 'https://kinora.dev/backgrounds/silk',
      category: 'Backgrounds',
      categorySlug: 'backgrounds',
      description: 'A glossy animated silk background.',
      tags: ['webgl', 'glow'],
      poster: '/assets/video/silk.webp',
      added: '2026-01-01',
      updated: '2026-01-02',
      dependencies: [],
      variants: {
        'JS-CSS': {
          shadcn: 'npx shadcn@latest add @kinora/Silk-JS-CSS',
          jsrepo: 'npx jsrepo@latest add https://kinora.dev/r/Silk-JS-CSS',
          dependencies: []
        }
      },
      props: [{ name: 'speed' }]
    },
    {
      name: 'SplitText',
      title: 'Split Text',
      slug: 'split-text',
      path: '/text-animations/split-text',
      docsUrl: 'https://kinora.dev/text-animations/split-text',
      category: 'Text Animations',
      categorySlug: 'text-animations',
      description: 'Animated text that splits into pieces.',
      tags: ['text'],
      dependencies: ['gsap'],
      variants: {}
    }
  ]
};

const assets = {
  fetch: async () => Response.json(catalogue)
};

const call = (path, options = {}) =>
  handlePublicApi(
    new Request(`https://kinora.dev${path}`, options),
    { ASSETS: assets },
    new URL(`https://kinora.dev${path}`)
  );

test('components.json returns a public summary without prop payloads', async () => {
  resetPublicApiCache();
  const response = await call('/api/components.json');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*');
  const body = await response.json();
  assert.equal(body.count, 2);
  assert.equal(body.components[0].name, 'Silk');
  assert.equal(body.components[0].variants['JS-CSS'].shadcn, 'npx shadcn@latest add @kinora/Silk-JS-CSS');
  assert.equal('props' in body.components[0], false);
});

test('search ranks matches, supports a category filter and caps the limit', async () => {
  resetPublicApiCache();
  const glow = await call('/api/search?q=glow');
  assert.equal(glow.status, 200);
  const glowBody = await glow.json();
  assert.equal(glowBody.count, 1);
  assert.equal(glowBody.results[0].name, 'Silk');

  const filtered = await call('/api/search?q=splits&category=text-animations&limit=1');
  const filteredBody = await filtered.json();
  assert.equal(filteredBody.count, 1);
  assert.equal(filteredBody.results[0].name, 'SplitText');

  const none = await call('/api/search?q=splits&category=backgrounds');
  assert.equal((await none.json()).count, 0);
});

test('search rejects an empty query and other methods', async () => {
  resetPublicApiCache();
  const empty = await call('/api/search?q=');
  assert.equal(empty.status, 400);
  assert.match(empty.headers.get('Cache-Control'), /no-store/);

  const post = await call('/api/search?q=silk', { method: 'POST' });
  assert.equal(post.status, 405);

  const preflight = await call('/api/search', { method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), '*');
});

test('the API reports an unavailable catalogue instead of throwing', async () => {
  resetPublicApiCache();
  const failing = {
    fetch: async () => new Response('missing', { status: 404 })
  };
  const response = await handlePublicApi(
    new Request('https://kinora.dev/api/components.json'),
    { ASSETS: failing },
    new URL('https://kinora.dev/api/components.json')
  );
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /temporarily unavailable/);
});
