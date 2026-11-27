#!/usr/bin/env node
/**
 * Runs `jsrepo build` and reports how the registry size changed since the previous run.
 *
 * The previous count is kept in `.cache/registry-stats.json` (gitignored): cache that directory in CI
 * to see a delta between workflow runs. A missing cache prints no delta rather than pretending zero.
 *
 * The whole registry is hashed from its authored inputs (the four variant folders, metadata,
 * categories, dependencies and the jsrepo config). When the hash matches the previous run and
 * `public/r/registry.json` exists, the expensive jsrepo build is skipped. `--force` (or
 * `--no-cache`) rebuilds anyway; `--dry-run` reports what would happen without writing.
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = path.join(ROOT, 'public', 'r', 'registry.json');
const STATS = path.join(ROOT, '.cache', 'registry-stats.json');
const INPUT_CACHE = path.join(ROOT, '.cache', 'registry-inputs.json');

const INPUTS = [
  'src/content',
  'src/tailwind',
  'src/ts-default',
  'src/ts-tailwind',
  'src/constants/Information.js',
  'src/constants/Categories.js',
  'src/utils/dependencies.js',
  'scripts/generateManifest.js',
  'jsrepo.config.ts',
  'package.json',
  'package-lock.json'
];

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const force = args.has('--force') || args.has('--no-cache');

const files = (relative, out = []) => {
  const absolute = path.join(ROOT, relative);
  if (!fs.existsSync(absolute)) return out;
  const stat = fs.statSync(absolute);
  if (stat.isFile()) {
    out.push(relative);
    return out;
  }
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    files(path.join(relative, entry.name), out);
  }
  return out;
};

const inputHash = () => {
  const hash = crypto.createHash('sha256');
  for (const relative of INPUTS.flatMap(input => files(input))) {
    hash.update(relative);
    hash.update(fs.readFileSync(path.join(ROOT, relative)));
  }
  return hash.digest('hex');
};

const hash = inputHash();
const previousInputs = fs.existsSync(INPUT_CACHE) ? JSON.parse(fs.readFileSync(INPUT_CACHE, 'utf8')) : null;
const unchanged = !force && previousInputs?.hash === hash && fs.existsSync(REGISTRY);

if (dryRun) {
  console.log(
    `[dry-run] registry inputs ${hash.slice(0, 12)} — would ${unchanged ? 'skip the jsrepo build' : 'run jsrepo build'}.`
  );
  process.exit(0);
}

if (unchanged) {
  console.log(`Registry inputs unchanged (${hash.slice(0, 12)}); skipping jsrepo build. Use --force to rebuild.`);
  process.exit(0);
}

const jsrepoDir = path.join(ROOT, 'node_modules', 'jsrepo');
const { bin } = JSON.parse(fs.readFileSync(path.join(jsrepoDir, 'package.json'), 'utf8'));
const jsrepoBin = path.join(jsrepoDir, typeof bin === 'string' ? bin : bin.jsrepo);

const build = spawnSync(process.execPath, [jsrepoBin, 'build'], {
  cwd: ROOT,
  stdio: 'inherit'
});
if (build.status !== 0) process.exit(build.status ?? 1);

const items = JSON.parse(fs.readFileSync(REGISTRY, 'utf8')).items ?? [];
const count = items.length;
const previous = fs.existsSync(STATS) ? JSON.parse(fs.readFileSync(STATS, 'utf8')) : null;
const delta = previous ? count - previous.count : null;

const change =
  delta === null
    ? 'no previous run cached'
    : delta === 0
      ? `unchanged since ${previous.at}`
      : `${delta > 0 ? '+' : ''}${delta} since ${previous.at}`;

console.log(`Registry: ${count} items — ${change}`);

fs.mkdirSync(path.dirname(STATS), { recursive: true });
fs.writeFileSync(STATS, `${JSON.stringify({ count, at: new Date().toISOString() }, null, 2)}\n`);
fs.writeFileSync(INPUT_CACHE, `${JSON.stringify({ hash, at: new Date().toISOString() }, null, 2)}\n`);
