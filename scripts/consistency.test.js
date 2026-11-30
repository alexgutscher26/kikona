import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../src/constants/Categories.js';
import { componentManifest } from '../src/constants/componentManifest.js';
import { CATEGORY_PREVIEW_PICKS, MARQUEE_PICKS } from '../src/constants/LandingPicks.js';
import { componentMetadata } from '../src/constants/Information.js';
import { REMOVED_ROUTES } from '../src/constants/removedRoutes.js';
import { getComponentCatalog } from '../src/utils/catalog.js';
import { buildManifest } from './generateManifest.js';
import { getSeoRoutes } from './seoRoutes.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DOC_LOADERS = new Set([
  'introduction',
  'design-principles',
  'colors',
  'theming',
  'styling',
  'installation',
  'frameworks',
  'recipes',
  'upgrading',
  'registry',
  'mcp',
  'agent-skills',
  'theming-for-agents',
  'llms',
  'changelog',
  'faq'
]);
const VARIANTS = ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW'];

const metadataEntries = () => Object.entries(componentMetadata);

test('removed component URLs are not live routes', () => {
  const live = new Set(getSeoRoutes().map(page => page.path));
  const catalog = getComponentCatalog();
  for (const path of Object.keys(REMOVED_ROUTES)) {
    assert.equal(live.has(path), false, `${path} is marked removed but is still a route`);
    assert.equal(
      catalog.some(item => item.path === path),
      false,
      `${path} is marked removed but is still in the catalog`
    );
  }
});
const visibleEntries = () => metadataEntries().filter(([, meta]) => !meta.hidden);
const slugOf = meta => new URL(meta.docsUrl).pathname.split('/').pop();

const categoryKeys = () =>
  CATEGORIES.filter(category => category.name !== 'Get Started').flatMap(category =>
    category.subcategories.map(name => ({
      category: category.name,
      key: `${category.name.replaceAll(' ', '')}/${name.replaceAll(' ', '')}`
    }))
  );

const loaders = () => {
  const source = fs.readFileSync(path.join(ROOT, 'src/constants/Components.js'), 'utf8');
  return [...source.matchAll(/^ {2}(?:'([a-z0-9-]+)'|([a-z0-9-]+)):\s*\(\)\s*=>\s*import\('([^']+)'\)/gm)].map(
    match => ({
      slug: match[1] ?? match[2],
      spec: match[3]
    })
  );
};

const resolveImport = spec => {
  const target = path.resolve(ROOT, 'src/constants', spec);
  const candidates = path.extname(target)
    ? [target]
    : [`${target}.jsx`, `${target}.js`, path.join(target, 'index.jsx'), path.join(target, 'index.js')];
  return candidates.find(candidate => fs.existsSync(candidate)) ?? null;
};

test('every category entry resolves to a metadata key, and every visible component is listed', () => {
  const missing = categoryKeys().filter(({ key }) => !componentMetadata[key]);
  assert.deepEqual(
    missing.map(entry => entry.key),
    [],
    'category entries without an Information.js entry (hidden components still need metadata)'
  );

  const listed = new Set(categoryKeys().map(({ key }) => key));
  const unlisted = visibleEntries()
    .map(([key]) => key)
    .filter(key => !listed.has(key));
  assert.deepEqual(unlisted, [], 'visible components missing from their Categories.js list');

  const hidden = metadataEntries()
    .filter(([, meta]) => meta.hidden)
    .map(([key]) => key);
  for (const key of hidden)
    assert.ok(!listed.has(key), `${key} is hidden but still listed in Categories.js — hidden means unlisted`);
});

test('every metadata key has a loader slug, and every loader has metadata', () => {
  const all = loaders();
  const slugToKey = new Map(metadataEntries().map(([key, meta]) => [slugOf(meta), key]));
  const loaderSlugs = new Set(all.filter(loader => !DOC_LOADERS.has(loader.slug)).map(loader => loader.slug));

  const loadersWithoutMetadata = [...loaderSlugs].filter(slug => !slugToKey.has(slug));
  assert.deepEqual(loadersWithoutMetadata, [], 'Components.js loaders with no Information.js entry');

  const metadataWithoutLoader = [...slugToKey.keys()].filter(slug => !loaderSlugs.has(slug));
  assert.deepEqual(metadataWithoutLoader, [], 'Information.js entries with no Components.js loader');

  assert.equal(loaderSlugs.size, slugToKey.size);
});

test('no Components.js loader points at a missing demo file', () => {
  const broken = loaders()
    .filter(loader => !DOC_LOADERS.has(loader.slug))
    .map(loader => ({ ...loader, file: resolveImport(loader.spec) }))
    .filter(loader => !loader.file);
  assert.deepEqual(
    broken.map(loader => `${loader.slug} -> ${loader.spec}`),
    [],
    'unresolvable demo imports'
  );
});

test('every visible component ships its video, light variant and posters', () => {
  const missing = [];
  for (const [key, meta] of visibleEntries()) {
    const video = path.join(ROOT, 'public', meta.videoUrl);
    const extension = path.extname(video);
    const base = video.slice(0, -extension.length);
    const required = [
      video,
      `${base}-light${extension}`,
      `${base}.webp`,
      `${base}-light.webp`,
      `${base}-480.webp`,
      `${base}.avif`,
      `${base}-480.avif`,
      `${base}-light-480.webp`,
      `${base}-light.avif`,
      `${base}-light-480.avif`
    ];
    const gone = required.filter(file => !fs.existsSync(file)).map(file => path.relative(ROOT, file));
    if (gone.length) missing.push(`${key}: ${gone.join(', ')}`);
  }
  assert.deepEqual(missing, []);
});

test('every routed component has an OG card and no card exists without a route', () => {
  const catalog = getComponentCatalog();
  const routed = new Set(catalog.map(item => item.path));
  const cardPath = route => path.join(ROOT, 'public', `og${route}.jpg`);

  const missing = catalog.filter(item => !fs.existsSync(cardPath(item.path))).map(item => item.path);
  assert.deepEqual(missing, [], 'components without an OG card');

  const routable = new Set(metadataEntries().map(([, meta]) => new URL(meta.docsUrl).pathname));
  const cards = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.jpg')) cards.push(full);
    }
  };
  walk(path.join(ROOT, 'public/og'));
  const orphans = cards
    .map(
      card =>
        `/${path
          .relative(path.join(ROOT, 'public/og'), card)
          .replaceAll('\\', '/')
          .replace(/\.jpg$/, '')}`
    )
    .filter(route => !routable.has(route));
  assert.deepEqual(orphans, [], 'OG cards with no component route (run `npm run og:images -- --prune-only`)');

  assert.ok(routed.size > 0);
});

test('registry.json holds exactly four variants per component', () => {
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/r/registry.json'), 'utf8'));
  const expected = metadataEntries().length * VARIANTS.length;
  assert.equal(
    registry.items.length,
    expected,
    `registry has ${registry.items.length} items, expected ${expected} (${metadataEntries().length} components x ${VARIANTS.length} variants) — run \`npm run registry:build\``
  );

  const names = new Set(registry.items.map(item => item.name));
  for (const [key, meta] of metadataEntries()) {
    for (const variant of VARIANTS) {
      const name = `${meta.name}-${variant}`;
      assert.ok(names.has(name), `${key} is missing registry item ${name}`);
    }
  }
});

test('sitemap.xml matches the canonical public routes', () => {
  const expected = getSeoRoutes().filter(page => !page.robots?.includes('noindex'));
  const xml = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);

  const visible = visibleEntries().length;
  assert.equal(urls.length, expected.length, `sitemap has ${urls.length} URLs, expected ${expected.length}`);
  assert.ok(
    urls.length === visible + (expected.length - expected.filter(page => page.kind === 'component').length),
    `sitemap URL count must be ${visible} components + ${expected.length - visible} static pages`
  );

  const paths = new Set(urls.map(url => new URL(url).pathname));
  const absent = expected.filter(page => !paths.has(page.path)).map(page => page.path);
  assert.deepEqual(absent, [], 'routes missing from the sitemap (run `npm run sitemap`)');
});

test('Information.js has no duplicate component keys', () => {
  const source = fs.readFileSync(path.join(ROOT, 'src/constants/Information.js'), 'utf8');
  const keys = [...source.matchAll(/^ {2}'([^']+)':\s*\{/gm)].map(match => match[1]);
  const seen = new Set();
  const duplicates = keys.filter(key => (seen.has(key) ? true : (seen.add(key), false)));
  assert.deepEqual(duplicates, [], 'duplicate metadata keys: the later object silently wins');
  assert.equal(keys.length, metadataEntries().length, 'every metadata entry must be a top-level key');
});

test('backgroundThemeProps keys reference existing components', () => {
  const source = fs.readFileSync(path.join(ROOT, 'src/constants/backgroundThemeProps.js'), 'utf8');
  const keys = [...source.matchAll(/^ {2}'?([a-z0-9-]+)'?:/gm)].map(match => match[1]);
  assert.ok(keys.length > 0);

  const known = new Set(metadataEntries().map(([, meta]) => slugOf(meta)));
  const unknown = keys.filter(key => !known.has(key));
  assert.deepEqual(unknown, [], 'theme props for components that do not exist');

  const themed = new Set(keys);
  const unthemed = getComponentCatalog()
    .filter(item => item.category === 'Backgrounds' && !themed.has(item.slug))
    .map(item => item.slug);
  assert.deepEqual(unthemed, [], 'backgrounds without light-mode props');
});

test('preview choreography and studio thumbs reference existing components', () => {
  const known = new Set(metadataEntries().map(([, meta]) => slugOf(meta)));

  const choreography = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/previews/choreography.json'), 'utf8'));
  const choreographySlugs = Object.values(choreography).map(entry => entry.slug);
  assert.equal(new Set(choreographySlugs).size, choreographySlugs.length, 'duplicate slugs in choreography.json');
  assert.deepEqual(
    choreographySlugs.filter(slug => !known.has(slug)),
    []
  );

  const thumbs = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/assets/studio/thumbs.json'), 'utf8'));
  assert.deepEqual(
    Object.keys(thumbs).filter(slug => !known.has(slug)),
    []
  );
});

test('the generated manifest matches Information.js + Categories.js', () => {
  const generated = buildManifest();
  assert.deepEqual(
    generated,
    componentManifest,
    'src/constants/componentManifest.js is stale — run `npm run manifest`'
  );
  assert.equal(generated.length, metadataEntries().length, 'the manifest must list every metadata entry');
  assert.equal(
    getComponentCatalog().length,
    visibleEntries().length,
    'the catalogue must only list visible components'
  );
  assert.ok(generated.every(item => item.meta && item.path && item.slug && item.category));
  assert.deepEqual(
    generated
      .filter(item => item.hidden)
      .map(item => item.key)
      .sort(),
    metadataEntries()
      .filter(([, meta]) => meta.hidden)
      .map(([key]) => key)
      .sort(),
    'hidden components must stay in the manifest so the registry can ship them'
  );
});

test('curated landing picks reference visible manifest components in their category', () => {
  const byPath = new Map(getComponentCatalog().map(item => [item.path, item]));
  const problems = [];

  const surfaces = { marquee: MARQUEE_PICKS, previews: CATEGORY_PREVIEW_PICKS };
  for (const [surface, groups] of Object.entries(surfaces)) {
    for (const [category, paths] of Object.entries(groups)) {
      if (!CATEGORIES.some(entry => entry.name === category)) {
        problems.push(`${surface}: ${category} is not a category`);
        continue;
      }
      if (surface === 'previews' && paths.length > 5) {
        problems.push(`${surface}: ${category} lists ${paths.length} previews, max 5`);
      }

      const seen = new Set();
      for (const path of paths) {
        if (seen.has(path)) problems.push(`${surface}: ${category} lists ${path} twice`);
        seen.add(path);

        const item = byPath.get(path);
        if (!item) problems.push(`${surface}: ${path} is not a visible component`);
        else if (item.category !== category) problems.push(`${surface}: ${path} is ${item.category}, not ${category}`);
      }
    }
  }

  assert.deepEqual(problems, []);
});
