import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  SECURITY_HEADERS,
  CONTENT_SECURITY_POLICY,
  PERMISSIONS_POLICY,
  withSecurityHeaders
} from '../worker/securityHeaders.js';
import worker from '../worker/index.js';
import { findAdvisories, evaluateAudit } from './auditGate.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => fs.readFileSync(path.join(ROOT, relative), 'utf8');

const inlineScriptHashes = html =>
  [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    match => `sha256-${crypto.createHash('sha256').update(match[1], 'utf8').digest('base64')}`
  );

test('script-src pins every inline script in index.html and nothing else', () => {
  const hashes = inlineScriptHashes(read('index.html'));
  assert.ok(hashes.length >= 2, 'expected the boot script and the JSON-LD block');
  for (const hash of hashes) {
    assert.match(
      CONTENT_SECURITY_POLICY,
      new RegExp(`'${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`),
      `missing ${hash} in CSP`
    );
  }
  const quoted = [...CONTENT_SECURITY_POLICY.matchAll(/'(sha256-[^']+)'/g)].map(match => match[1]);
  assert.deepEqual(quoted.sort(), hashes.sort(), 'CSP lists a hash that index.html no longer has');
});

test('the same inline scripts are pinned after the production build', () => {
  const built = path.join(ROOT, 'dist', 'index.html');
  if (!fs.existsSync(built)) return; // build output is optional for this test
  assert.deepEqual(
    inlineScriptHashes(fs.readFileSync(built, 'utf8')).sort(),
    inlineScriptHashes(read('index.html')).sort()
  );
});

test('public/_headers mirrors the Worker policy for static assets', () => {
  const contents = read('public/_headers');
  assert.match(contents, /^\/\*$/m);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    assert.ok(contents.includes(`  ${name}: ${value}`), `public/_headers is missing ${name}`);
  }
});

test('_headers caches HTML, media, bundles and registry JSON separately', () => {
  const blocks = new Map(
    read('public/_headers')
      .split(/\n\n+/)
      .map(block => block.trim().split('\n'))
      .map(([pattern, ...lines]) => [pattern.trim(), lines.map(line => line.trim())])
  );

  assert.ok(blocks.get('/*').includes('Cache-Control: no-cache'), 'HTML should revalidate');
  assert.deepEqual(blocks.get('/r/*'), ['! Cache-Control', 'Cache-Control: public, max-age=300'], 'registry JSON');
  assert.deepEqual(
    blocks.get('/assets/video/*'),
    ['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable'],
    'video should be immutable and must detach the inherited value instead of joining it'
  );
  for (const pattern of ['/assets/*.js', '/assets/*.css']) {
    assert.ok(blocks.get(pattern).includes('Cache-Control: public, max-age=31536000, immutable'), pattern);
  }
  assert.deepEqual(blocks.get('/mcp/*'), [
    'Access-Control-Allow-Origin: *',
    '! Cache-Control',
    'Cache-Control: public, max-age=300'
  ]);
});

test('script-src has no unsafe-inline and index.html has no inline event handlers', () => {
  assert.doesNotMatch(CONTENT_SECURITY_POLICY, /script-src[^;]*unsafe-inline/);
  assert.doesNotMatch(read('index.html'), /\son[a-z]+\s*=\s*"/i, 'an inline handler would be blocked by the CSP');
});

test('the policy keeps the origins the site actually loads', () => {
  for (const origin of [
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
    'https://images.unsplash.com',
    'https://picsum.photos',
    'https://api.github.com',
    'https://cdn.jsdelivr.net',
    'https://media.kinora.dev',
    'https://*.ingest.us.sentry.io'
  ]) {
    assert.ok(CONTENT_SECURITY_POLICY.includes(origin), `CSP is missing ${origin}`);
  }
  assert.match(PERMISSIONS_POLICY, /camera=\(self\)/);
  assert.match(PERMISSIONS_POLICY, /microphone=\(self\)/);
  assert.match(PERMISSIONS_POLICY, /geolocation=\(\)/);
});

test('/health answers from the Worker with the security policy attached', async () => {
  const assets = { fetch: async () => new Response('asset') };
  const response = await worker.fetch(new Request('https://kinora.dev/health'), { ASSETS: assets });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Content-Security-Policy'), SECURITY_HEADERS['Content-Security-Policy']);
});

test('removed component URLs answer 410 instead of a soft 404', async () => {
  const assets = { fetch: async () => new Response('asset') };
  const response = await worker.fetch(new Request('https://kinora.dev/backgrounds/beams'), { ASSETS: assets });
  assert.equal(response.status, 410);
  assert.match(await response.text(), /was removed/);
});

test('embed routes are frameable while the rest of the site is not', async () => {
  const assets = { fetch: async () => new Response('<!doctype html><title>embed</title>') };
  const response = await worker.fetch(new Request('https://kinora.dev/embed/backgrounds/silk'), { ASSETS: assets });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors \*/);
  assert.doesNotMatch(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);

  const docs = await worker.fetch(new Request('https://kinora.dev/backgrounds/silk'), { ASSETS: assets });
  assert.match(docs.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
});

test('embed routes serve the SPA shell instead of a static 404', async () => {
  const requested = [];
  const assets = {
    fetch: async request => {
      requested.push(new URL(request.url).pathname);
      return new Response('<!doctype html><title>app</title>', { status: 200 });
    }
  };
  const response = await worker.fetch(new Request('https://kinora.dev/embed/backgrounds/silk'), { ASSETS: assets });
  assert.equal(response.status, 200);
  assert.deepEqual(requested, ['/']);
});

test('withSecurityHeaders applies both headers without dropping existing ones', () => {
  const response = new Response('ok', { headers: { 'Cache-Control': 'no-store' } });
  const secured = withSecurityHeaders(response);
  assert.equal(secured.headers.get('Cache-Control'), 'no-store');
  assert.equal(secured.headers.get('Content-Security-Policy'), SECURITY_HEADERS['Content-Security-Policy']);
  assert.equal(secured.headers.get('Permissions-Policy'), SECURITY_HEADERS['Permissions-Policy']);
});

test('security.txt is publishable: contact, canonical and a future expiry', () => {
  const contents = read('public/.well-known/security.txt');
  assert.match(contents, /^Contact: https:\/\//m);
  assert.match(contents, /^Canonical: https:\/\/kinora\.dev\/\.well-known\/security\.txt$/m);
  const expires = contents.match(/^Expires: (.+)$/m)?.[1];
  assert.ok(expires, 'security.txt needs an Expires field');
  assert.ok(new Date(expires) > new Date(), 'security.txt Expires must be in the future');
});

test('.gitignore covers environment files and the Freebuff workspace', () => {
  const ignore = read('.gitignore');
  assert.match(ignore, /^\.env(\.\*)?$/m);
  assert.match(ignore, /^\.freebuff\/$/m);
});

test('nothing in src evaluates code at runtime', () => {
  const walk = dir =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
  const offenders = walk(path.join(ROOT, 'src'))
    .filter(file => /\.(js|jsx|ts|tsx)$/.test(file))
    .filter(file => /\bnew Function\s*\(|\beval\s*\(/.test(fs.readFileSync(file, 'utf8')));
  assert.deepEqual(offenders, [], 'user code must run in a sandboxed iframe, never eval in the app origin');
});

test('DomeGallery defaults are local files, not third-party hotlinks', () => {
  const variants = [
    'src/content/Components/DomeGallery/DomeGallery.jsx',
    'src/tailwind/Components/DomeGallery/DomeGallery.jsx',
    'src/ts-default/Components/DomeGallery/DomeGallery.tsx',
    'src/ts-tailwind/Components/DomeGallery/DomeGallery.tsx'
  ];
  for (const variant of variants) {
    const source = read(variant);
    assert.doesNotMatch(source, /images\.unsplash\.com/, `${variant} still hotlinks Unsplash`);
    assert.match(
      source,
      /\/assets\/images\/dome-gallery\/01-abstract\.webp/,
      `${variant} should use the mirrored images`
    );
  }
});

test('the audit gate blocks new advisories and expired baselines', () => {
  const report = {
    vulnerabilities: {
      example: {
        severity: 'high',
        range: '<2.0.0',
        via: [
          {
            source: 1,
            severity: 'high',
            url: 'https://github.com/advisories/GHSA-test',
            title: 'Example',
            range: '<2.0.0'
          }
        ]
      },
      chained: { severity: 'high', range: '1', via: ['example'] }
    }
  };
  const advisories = findAdvisories(report);
  assert.equal(advisories.length, 1, 'transitive string entries are not separate advisories');

  const now = new Date('2027-01-01T00:00:00.000Z');
  assert.equal(evaluateAudit({ advisories, baseline: [], now }).blocking.length, 1);

  const future = [{ package: 'example', advisory: 'https://github.com/advisories/GHSA-test', expires: '2027-06-01' }];
  assert.equal(evaluateAudit({ advisories, baseline: future, now }).allowed.length, 1);

  const past = [{ ...future[0], expires: '2026-12-01' }];
  assert.equal(evaluateAudit({ advisories, baseline: past, now }).expired.length, 1);

  const stale = evaluateAudit({ advisories: [], baseline: future, now });
  assert.equal(stale.stale.length, 1);
});
