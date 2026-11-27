#!/usr/bin/env node
/**
 * Determinism check for every generated catalogue: hash the outputs, regenerate them with the same
 * commands the build uses, then fail when a byte changed.
 *
 * This is what makes the catalogues reproducible in CI (and therefore recoverable): if a generator
 * starts depending on the clock, locale, file order or a manual edit, this check fails instead of
 * silently drifting. OG images are excluded because they are binary renders; `npm run og:images`
 * regenerates them when needed.
 */
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = [
  'src/constants/componentManifest.js',
  'src/constants/searchIndex.js',
  'src/constants/kitDependencies.js',
  'public/mcp/catalogue.json',
  'public/llms.txt',
  'public/sitemap.xml',
  'public/rss.xml',
  'public/_headers'
];
const DIRS = ['public/r'];
const GENERATORS = [
  'registry:build',
  'mcp:catalogue',
  'kit:data',
  'manifest',
  'search:index',
  'llms:text',
  'sitemap',
  'rss',
  'headers'
];

const walk = dir =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

const snapshot = () => {
  const hashes = new Map();
  const targets = [...FILES.map(file => path.join(ROOT, file)), ...DIRS.flatMap(dir => walk(path.join(ROOT, dir)))];
  for (const file of targets) {
    const relative = path.relative(ROOT, file).split(path.sep).join('/');
    hashes.set(relative, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
  }
  return hashes;
};

const run = script => {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['run', script], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) {
    throw new Error(`npm run ${script} failed with exit code ${result.status}`);
  }
};

const main = () => {
  const before = snapshot();
  for (const script of GENERATORS) run(script);
  const after = snapshot();

  const changed = [];
  for (const [file, hash] of after) {
    if (!before.has(file)) changed.push(`${file} (new)`);
    else if (before.get(file) !== hash) changed.push(file);
  }
  for (const file of before.keys()) if (!after.has(file)) changed.push(`${file} (deleted)`);

  if (changed.length) {
    console.error(`\nCatalogues are not deterministic — ${changed.length} file(s) changed on regeneration:`);
    for (const file of changed.slice(0, 20)) console.error(`  ${file}`);
    if (changed.length > 20) console.error(`  … ${changed.length - 20} more`);
    process.exit(1);
  }

  console.log(`Catalogue check passed: ${after.size} generated files reproduce byte-for-byte.`);
};

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
