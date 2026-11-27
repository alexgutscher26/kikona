import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { getSeoRoutes, getSeoAliases, getSeoRedirects, getRouteFile } from './seoRoutes.js';
import { escapeHtml } from './prerenderContent.js';
import { SITE_URL } from '../src/utils/seo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const internalLinks = html => [...html.matchAll(/<a\b[^>]*href="(\/[^"?#]*)/g)].map(match => match[1]);

/**
 * Every prerendered document must carry exactly one canonical, title, description, H1, OG image,
 * robots directive and boot loader, and may only link to routes that exist.
 */
export const assertDocument = (page, html, { dist, validPaths } = {}) => {
  assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1, `${page.path}: canonical count`);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}${page.canonicalPath}"`), `${page.path}: canonical`);
  assert.ok(html.includes(`<title>${escapeHtml(page.title)}</title>`), `${page.path}: title`);
  assert.ok(
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] === escapeHtml(page.description),
    `${page.path}: description`
  );
  assert.equal((html.match(/<h1>/g) ?? []).length, 1, `${page.path}: H1`);
  assert.ok(html.includes('data-prerendered="true"'), `${page.path}: body`);
  assert.ok(html.includes('id="rb-boot-script"'), `${page.path}: first-paint boot script`);
  assert.ok(html.includes('id="rb-boot-style"'), `${page.path}: first-paint boot styles`);
  assert.ok(
    html.indexOf('id="rb-boot-loader"') >= 0 &&
      html.indexOf('id="rb-boot-loader"') < html.indexOf('<!--rb-app-start-->'),
    `${page.path}: boot loader must survive root replacement`
  );
  assert.ok(html.includes(`content="${page.robots || 'index, follow'}"`), `${page.path}: robots`);

  // Social card: the meta tag must be present, and for component routes it must point at a real file.
  const ogImage = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/)?.[1];
  assert.ok(ogImage, `${page.path}: og:image`);
  if (page.image) {
    assert.equal(ogImage, `${SITE_URL}${page.image}`, `${page.path}: og:image target`);
    if (dist) {
      const card = path.join(dist, page.image);
      assert.ok(fs.existsSync(card), `${page.path}: OG card missing at ${page.image}`);
    }
  }

  if (validPaths) {
    for (const href of internalLinks(html))
      assert.ok(validPaths.has(href), `${page.path}: broken internal link ${href}`);
  }
};

export const assertNotFound = (html, { root = ROOT } = {}) => {
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /<h1>This page doesn/);
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8')).assets.not_found_handling,
    '404-page'
  );
};

export const assertSitemap = (pages, sitemap) => {
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const expected = pages.filter(page => !page.robots?.includes('noindex')).map(page => `${SITE_URL}${page.path}`);
  assert.deepEqual(
    urls,
    expected,
    'Sitemap should contain canonical public pages, not aliases or private utility pages'
  );
};

export const verifySeo = ({ dist = path.join(ROOT, 'dist'), root = ROOT } = {}) => {
  const pages = getSeoRoutes();
  const aliases = getSeoAliases(pages);
  const routes = [...pages, ...aliases];
  const validPaths = new Set([...routes.map(page => page.path), ...getSeoRedirects(pages).map(item => item.from)]);

  for (const page of routes) {
    const file = path.join(dist, getRouteFile(page.path));
    assertDocument(page, fs.readFileSync(file, 'utf8'), { dist, validPaths });
  }

  assertNotFound(fs.readFileSync(path.join(dist, '404.html'), 'utf8'), { root });
  assertSitemap(pages, fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'));

  return routes.length;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const verified = verifySeo();
  console.log(
    `SEO verification passed: ${verified} route documents, internal links, canonical metadata, OG cards, sitemap and 404 configuration.`
  );
}
