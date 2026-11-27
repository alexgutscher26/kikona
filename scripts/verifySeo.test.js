import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SITE_URL } from '../src/utils/seo.js';
import { assertDocument, assertSitemap } from './verifySeo.js';

/**
 * Contract: the SEO verifier must fail loudly on the four regressions that used to slip through —
 * a missing title, description or OG card, and a sitemap that disagrees with the routes.
 */
const page = {
  path: '/backgrounds/prism',
  canonicalPath: '/backgrounds/prism',
  title: 'Prism',
  description: 'A rotating prism.',
  kind: 'component',
  image: '/og/backgrounds/prism.jpg'
};

const documentHtml = () =>
  `<!doctype html><html><head>` +
  `<link rel="canonical" href="${SITE_URL}${page.canonicalPath}">` +
  `<title>${page.title}</title>` +
  `<meta name="description" content="${page.description}">` +
  `<meta property="og:image" content="${SITE_URL}${page.image}">` +
  `<meta property="og:image:width" content="1200">` +
  `<meta property="og:image:height" content="630">` +
  `<meta name="twitter:card" content="summary_large_image">` +
  `<meta name="robots" content="index, follow">` +
  `<script id="route-jsonld" type="application/ld+json">{"@graph":[` +
  `{"@type":"BreadcrumbList","itemListElement":[{},{},{}]},` +
  `{"@type":"SoftwareSourceCode"},{"@type":"TechArticle"}]}</script>` +
  `</head><body><h1>Prism</h1><div data-prerendered="true"></div>` +
  `<script id="rb-boot-script"></script><style id="rb-boot-style"></style>` +
  `<div id="rb-boot-loader"></div><!--rb-app-start--></body></html>`;

const fixtureDist = t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rb-seo-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'og/backgrounds'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'og/backgrounds/prism.jpg'), 'png');
  return dir;
};

test('a complete document passes', t => {
  assertDocument(page, documentHtml(), { dist: fixtureDist(t) });
});

test('a missing title fails', t => {
  const html = documentHtml().replace('<title>Prism</title>', '');
  assert.throws(() => assertDocument(page, html, { dist: fixtureDist(t) }), /canonical count|title/);
});

test('a missing description fails', t => {
  const html = documentHtml().replace(/<meta name="description"[^>]*>/, '');
  assert.throws(() => assertDocument(page, html, { dist: fixtureDist(t) }), /description/);
});

test('a missing OG card file fails', t => {
  const dist = fixtureDist(t);
  fs.rmSync(path.join(dist, 'og/backgrounds/prism.jpg'));
  assert.throws(() => assertDocument(page, documentHtml(), { dist }), /OG card missing/);
});

test('a mismatched OG image fails', t => {
  const html = documentHtml().replace(`${SITE_URL}${page.image}`, `${SITE_URL}/og.jpg`);
  assert.throws(() => assertDocument(page, html, { dist: fixtureDist(t) }), /og:image target/);
});

test('an internal link to a non-existent route fails', t => {
  const dist = fixtureDist(t);
  const html = documentHtml().replace('<!--rb-app-start-->', '<a href="/backgrounds/deleted">x</a><!--rb-app-start-->');
  assert.throws(
    () => assertDocument(page, html, { dist, validPaths: new Set(['/backgrounds/prism']) }),
    /broken internal link/
  );
});

test('a sitemap that disagrees with the routes fails', () => {
  const pages = [
    { path: '/', robots: undefined },
    { path: '/hidden', robots: 'noindex, follow' }
  ];
  const sitemap = `<urlset><url><loc>${SITE_URL}/</loc></url><url><loc>${SITE_URL}/hidden</loc></url></urlset>`;
  assert.throws(() => assertSitemap(pages, sitemap), /Sitemap/);

  const good = `<urlset><url><loc>${SITE_URL}/</loc></url></urlset>`;
  assertSitemap(pages, good);
});
