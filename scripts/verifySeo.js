import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { getSeoRoutes, getSeoAliases, getSeoRedirects, getRouteFile } from './seoRoutes.js';
import { escapeHtml } from './prerenderContent.js';
import { CATEGORY_SEO, SITE_URL } from '../src/utils/seo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const internalLinks = html => [...html.matchAll(/<a\b[^>]*href="(\/[^"?#]*)/g)].map(match => match[1]);

/**
 * Every prerendered document must carry exactly one canonical, title, description, H1, OG image,
 * robots directive and boot loader, and may only link to routes that exist. Component and category
 * documents also carry route JSON-LD; the generated feeds and llms indexes are checked once after
 * the route pass.
 */
/**
 * @param {any} page
 * @param {string} html
 * @param {{ dist?: string, validPaths?: Set<string> | string[] }} [options]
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

  const metaContent = (attr, key) => html.match(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`))?.[1];
  assert.equal(metaContent('property', 'og:image:width'), '1200', `${page.path}: og:image:width`);
  assert.equal(metaContent('property', 'og:image:height'), '630', `${page.path}: og:image:height`);
  assert.equal(metaContent('name', 'twitter:card'), 'summary_large_image', `${page.path}: twitter:card`);

  const routeJsonLd = html.match(/<script\b[^>]*id="route-jsonld"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const isCategoryPage = page.kind === 'catalog' && page.canonicalPath.startsWith('/c/');
  if (page.kind === 'component' || isCategoryPage) {
    assert.ok(routeJsonLd, `${page.path}: route JSON-LD`);
    const graph = (() => {
      const data = JSON.parse(routeJsonLd);
      return Array.isArray(data['@graph']) ? data['@graph'] : [data];
    })();
    const types = graph.map(node => node['@type']);
    assert.ok(types.includes('BreadcrumbList'), `${page.path}: BreadcrumbList`);
    if (page.kind === 'component') {
      assert.ok(types.includes('SoftwareSourceCode'), `${page.path}: SoftwareSourceCode`);
      assert.ok(types.includes('TechArticle'), `${page.path}: TechArticle`);
      assert.equal(
        graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.length,
        3,
        `${page.path}: component breadcrumb depth`
      );
    } else {
      assert.ok(types.includes('CollectionPage'), `${page.path}: CollectionPage`);
      assert.equal(
        graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.length,
        2,
        `${page.path}: category breadcrumb depth`
      );
    }
  }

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
    const paths = validPaths instanceof Set ? validPaths : new Set(validPaths);
    for (const href of internalLinks(html)) assert.ok(paths.has(href), `${page.path}: broken internal link ${href}`);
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

  const rss = fs.readFileSync(path.join(root, 'public', 'rss.xml'), 'utf8');
  assert.match(rss, /<image>/, 'main RSS channel image');
  assert.match(rss, /<enclosure\b[^>]*type="image\/jpeg"/, 'RSS item image');
  for (const slug of Object.keys(CATEGORY_SEO)) {
    const feed = fs.readFileSync(path.join(root, 'public', 'rss', `${slug}.xml`), 'utf8');
    assert.match(feed, /^<\?xml/, `${slug}: RSS declaration`);
    assert.ok(feed.includes(`https://kinora.dev/rss/${slug}.xml`), `${slug}: RSS self link`);
    assert.match(feed, /<item>/, `${slug}: RSS items`);
    assert.match(feed, /<enclosure\b[^>]*type="image\/jpeg"/, `${slug}: RSS item image`);
  }

  const llms = fs.readFileSync(path.join(root, 'public', 'llms.txt'), 'utf8');
  assert.match(llms, /^## Text Animations \(\d+\)$/m, 'llms: counted category headings');
  const llmsFull = fs.readFileSync(path.join(root, 'public', 'llms-full.txt'), 'utf8');
  assert.match(llmsFull, /^### /m, 'llms-full: component entries');
  assert.match(llmsFull, /\*\*Usage\*\*/, 'llms-full: usage examples');
  assert.match(llmsFull, /\*\*Props\*\*/, 'llms-full: prop tables');

  return routes.length;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const verified = verifySeo();
  console.log(
    `SEO verification passed: ${verified} route documents with canonical metadata, JSON-LD, breadcrumbs, OG cards, RSS feeds, llms indexes, sitemap and 404 configuration.`
  );
}
