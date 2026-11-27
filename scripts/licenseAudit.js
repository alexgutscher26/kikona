#!/usr/bin/env node
/**
 * License inventory for everything installed under node_modules.
 *
 * Reports the license of every package (including nested copies), groups them, and flags packages
 * that need a human look: copyleft, missing/UNLICENSED metadata, and custom licenses that are not on
 * the permissive allowlist. Run with `--strict` to exit non-zero when anything is flagged.
 *
 * The written findings and the obligations they imply live in LICENSE-AUDIT.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NODE_MODULES = path.join(ROOT, 'node_modules');

const ALLOWED = [
  /^MIT/i,
  /^ISC$/i,
  /^Apache-2\.0$/i,
  /^BSD-[23]-Clause/i,
  /^0BSD$/i,
  /^Unlicense$/i,
  /^CC0-1\.0$/i,
  /^MPL-2\.0$/i,
  /^OFL-1\.1$/i,
  /^Zlib$/i,
  /^BlueOak-1\.0\.0$/i,
  /^Python-2\.0$/i,
  /^Artistic-2\.0$/i,
  /^WTFPL$/i,
  /^CC-BY-4\.0$/i,
  /^Apache-2\.0 WITH LLVM-exception$/i
];

const COPYLEFT = /(^|\b)(A?GPL|LGPL|SSPL|CPAL|EUPL|OSL|CC-BY-NC|CC-BY-SA)/i;

const licenseOf = pkg => {
  if (typeof pkg.license === 'string') return pkg.license;
  if (pkg.license && typeof pkg.license === 'object' && pkg.license.type) return pkg.license.type;
  if (Array.isArray(pkg.licenses)) return pkg.licenses.map(entry => entry.type ?? entry).join(' OR ');
  return '';
};

const collect = () => {
  const packages = new Map();
  const queue = [NODE_MODULES];
  const seenDirs = new Set();

  while (queue.length) {
    const dir = queue.pop();
    if (!dir || seenDirs.has(dir) || !fs.existsSync(dir)) continue;
    seenDirs.add(dir);
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      const entryPath = path.join(dir, entry.name);
      if (entry.name.startsWith('@')) {
        for (const scoped of fs.readdirSync(entryPath, { withFileTypes: true })) {
          if (scoped.isDirectory()) examine(path.join(entryPath, scoped.name));
        }
      } else {
        examine(entryPath);
      }
    }
  }

  function examine(packageDir) {
    const manifestPath = path.join(packageDir, 'package.json');
    if (fs.existsSync(manifestPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        if (pkg.name) {
          const key = `${pkg.name}@${pkg.version ?? '0.0.0'}`;
          if (!packages.has(key)) {
            packages.set(key, { name: pkg.name, version: pkg.version ?? '', license: licenseOf(pkg) });
          }
        }
      } catch {
        // A broken manifest is reported by npm itself; skip it here.
      }
    }
    queue.push(path.join(packageDir, 'node_modules'));
  }

  return [...packages.values()];
};

const classify = pkg => {
  const license = pkg.license.trim();
  if (!license) return 'missing';
  if (/^UNLICENSED$/i.test(license) || /^SEE LICENSE/i.test(license)) return 'restricted';
  if (COPYLEFT.test(license)) return 'copyleft';
  if (ALLOWED.some(pattern => pattern.test(license))) return 'allowed';
  return 'review';
};

const main = () => {
  if (!fs.existsSync(NODE_MODULES)) {
    console.error('License audit needs node_modules. Run npm ci first.');
    process.exit(1);
  }

  const packages = collect();
  const buckets = { allowed: [], review: [], copyleft: [], restricted: [], missing: [] };
  for (const pkg of packages) buckets[classify(pkg)].push(pkg);

  const counts = new Map();
  for (const pkg of packages) {
    const label = pkg.license.trim() || '(none)';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  console.log(`License audit: ${packages.length} installed packages\n`);
  console.log('Licenses by package count:');
  for (const [license, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(count).padStart(4)}  ${license}`);
  }

  const flagged = [...buckets.copyleft, ...buckets.restricted, ...buckets.missing, ...buckets.review];
  if (flagged.length) {
    console.log(`\nNeeds review (${flagged.length}):`);
    for (const pkg of flagged) {
      console.log(
        `  ${classify(pkg).toUpperCase().padEnd(10)} ${pkg.name}@${pkg.version} — ${pkg.license.trim() || '(none)'}`
      );
    }
  } else {
    console.log('\nNo licenses need review.');
  }

  console.log('\nSee LICENSE-AUDIT.md for the obligations attached to the flagged packages.');
  if (process.argv.includes('--strict') && flagged.length) process.exit(1);
};

try {
  main();
} catch (error) {
  console.error(`License audit error: ${error.message}`);
  process.exit(1);
}
