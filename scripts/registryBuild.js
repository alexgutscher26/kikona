#!/usr/bin/env node
/**
 * Runs `jsrepo build` and reports how the registry size changed since the previous run.
 *
 * The previous count is kept in `.cache/registry-stats.json` (gitignored): cache that directory in CI
 * to see a delta between workflow runs. A missing cache prints no delta rather than pretending zero.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY = path.join(ROOT, 'public', 'r', 'registry.json');
const STATS = path.join(ROOT, '.cache', 'registry-stats.json');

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
