#!/usr/bin/env node
/**
 * Audits media under `public/assets` and `public/og` for files nothing references.
 *
 * References are resolved explicitly, because several are built at runtime instead of being written
 * as literals in the source:
 *
 *  - component videos: `Information.videoUrl` -> `base.{webm,mp4,webp}` plus the `-light` variants
 *    (`ComponentList`/`Sidebar` swap the suffix on colour mode)
 *  - advent: `advAsset(`gift-${theme}.{mov,webm,webp}`)` in `src/components/common/AdventCalendar`
 *  - SEO cards: `/og${new URL(docsUrl).pathname}.jpg` (`usePageSEO`, `categoryPreviews`)
 *
 * Usage:
 *   npm run audit:assets            # summary; exits 1 when unlisted orphans or missing assets exist
 *   npm run audit:assets -- --list  # also print every orphan path
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const TEXT = /\.(js|jsx|ts|tsx|mjs|cjs|css|json|md|html|txt|xml|webmanifest)$/i;
const ASSET_ROOTS = ['public/assets', 'public/og'];

/**
 * Folders that are deliberately unreferenced. Files here are reported separately and do not fail
 * the audit. Keep this list short and justified.
 */
const ALLOWED = [
  {
    prefix: 'public/assets/studio/',
    reason: 'Studio thumbnails + thumbs.json are consumed by an external preview service, not this app'
  }
];

const listArg = process.argv.includes('--list');

const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full.split(path.sep).join('/'));
  }
  return out;
};

const relative = file => '/' + file.replace(/^public\//, '');

const readCorpus = () => {
  const files = [];
  for (const dir of ['src', 'scripts']) files.push(...walk(dir).filter(file => TEXT.test(file)));
  files.push('index.html', 'README.md', 'package.json');
  files.push(
    ...walk('public').filter(
      file => !file.startsWith('public/assets') && !file.startsWith('public/og') && TEXT.test(file)
    )
  );
  return files.map(file => fs.readFileSync(file, 'utf8')).join('\n');
};

const information = fs.readFileSync('src/constants/Information.js', 'utf8');

const videoBases = [...information.matchAll(/videoUrl: '([^']+)'/g)].map(match =>
  match[1].replace(/\.(webm|mp4)$/i, '')
);

// Hidden components are registered but intentionally absent from the catalogue, sitemap and OG cards.
// The metadata blocks are small and flat enough to read here without importing Information.js, which
// keeps this script runnable against the throwaway fixture repo used by `scripts/tooling.test.js`.
const hiddenDocs = new Set(
  [...information.matchAll(/^ {2}'[^']+':\s*\{([\s\S]*?)^ {2}\},?$/gm)]
    .filter(([, body]) => /^ {4}hidden:\s*true/m.test(body))
    .map(([, body]) => body.match(/^ {4}docsUrl:\s*'([^']+)'/m)?.[1])
    .filter(Boolean)
    .map(url => new URL(url).pathname)
);

const docsPaths = [...information.matchAll(/docsUrl: '([^']+)'/g)]
  .map(match => new URL(match[1]).pathname)
  .filter(docsPath => !hiddenDocs.has(docsPath));

const derived = new Set();
for (const base of videoBases) {
  for (const suffix of ['', '-light']) {
    for (const ext of ['.webm', '.mp4', '.webp']) derived.add(base + suffix + ext);
  }
}
for (const theme of ['dark', 'light']) {
  for (const ext of ['.mov', '.webm', '.webp']) derived.add(`/assets/advent/gift-${theme}${ext}`);
}
for (const docsPath of docsPaths) derived.add(`/og${docsPath}.jpg`);

const corpus = readCorpus();

const isReferenced = file => {
  const rel = relative(file);
  const name = path.basename(file);
  const posterVariant = rel.match(/^(.*?)(?:-480)?\.(?:avif|webp)$/);
  const posterBase = posterVariant ? `${posterVariant[1]}.webp` : null;
  return (
    derived.has(rel) ||
    (posterBase && derived.has(posterBase)) ||
    corpus.includes(rel) ||
    corpus.includes(rel.slice(1)) ||
    corpus.includes(`'${name}`) ||
    corpus.includes(`"${name}`) ||
    corpus.includes(`/${name}`)
  );
};

// Referenced assets that are missing from disk: the inverse failure, caught here too.
const missing = [];
for (const base of videoBases) {
  if (!fs.existsSync(path.join('public', base + '.webm'))) missing.push(base + '.webm');
}
for (const docsPath of docsPaths) {
  const card = path.join('public', 'og', docsPath + '.jpg');
  if (!fs.existsSync(card)) missing.push(`/og${docsPath}.jpg`);
}

const assets = ASSET_ROOTS.flatMap(root => walk(root));
const orphans = assets.filter(file => !isReferenced(file));
const allowed = orphans.filter(file => ALLOWED.some(rule => file.startsWith(rule.prefix)));
const unexpected = orphans.filter(file => !allowed.includes(file));

const bytes = file => {
  try {
    return fs.statSync(file).size;
  } catch {
    return 0;
  }
};
const mb = value => (value / 1048576).toFixed(2) + ' MB';
const total = files => files.reduce((sum, file) => sum + bytes(file), 0);

const groupBy = files =>
  files.reduce((groups, file) => {
    const group = file.split('/').slice(0, 3).join('/');
    groups[group] = groups[group] ?? [];
    groups[group].push(file);
    return groups;
  }, {});

console.log(`audit:assets — ${assets.length} files scanned, ${orphans.length} unreferenced`);

if (unexpected.length) {
  console.log(`\nUnreferenced (${unexpected.length} files, ${mb(total(unexpected))}):`);
  for (const [folder, files] of Object.entries(groupBy(unexpected)).sort((a, b) => total(b[1]) - total(a[1]))) {
    console.log(`  ${folder} — ${files.length} files, ${mb(total(files))}`);
    if (listArg) files.forEach(file => console.log(`    ${file}`));
  }
}

if (allowed.length) {
  console.log(`\nAllowlisted (${allowed.length} files, ${mb(total(allowed))}):`);
  for (const rule of ALLOWED) {
    const files = allowed.filter(file => file.startsWith(rule.prefix));
    if (files.length) console.log(`  ${rule.prefix} — ${files.length} files, ${mb(total(files))} · ${rule.reason}`);
  }
}

if (missing.length) {
  console.log(`\nReferenced but missing (${missing.length}):`);
  missing.forEach(file => console.log(`  ${file}`));
}

if (!unexpected.length && !missing.length) {
  console.log('\nAsset references are clean.');
}

process.exit(unexpected.length || missing.length ? 1 : 0);
