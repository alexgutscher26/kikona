#!/usr/bin/env node
/**
 * Component health report — one line per invariant so a release can be signed off at a glance.
 *
 *   npm run health
 *
 * Every catalogue component must have a demo, a video file and an OG card on disk, and its preset
 * module and documented prop defaults are validated by `checkPropDocs` (which this reuses rather
 * than re-implementing). Hidden components are listed separately with their age, so the archive
 * policy documented in `Information.js` stays visible.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { getComponentCatalog } from '../src/utils/catalog.js';
import { componentMetadata } from '../src/constants/Information.js';
import { auditPropDocs } from './checkPropDocs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DAY_MS = 86_400_000;

const exists = (root, file) => fs.existsSync(path.join(root, file));

/**
 * Builds the report without printing, so tests can assert on it.
 *
 * @param {{ root?: string }} options Project root, defaults to the repository root.
 * @returns {Promise<{ rows: object[], docs: object, hidden: object[] }>} Health rows plus the prop audit and hidden list.
 */
export const buildHealthReport = async ({ root = ROOT } = {}) => {
  const catalog = getComponentCatalog();
  const docs = await auditPropDocs(root);
  const errorsByComponent = new Map();
  for (const error of docs.errors) {
    if (!errorsByComponent.has(error.component)) errorsByComponent.set(error.component, []);
    errorsByComponent.get(error.component).push(error.kind);
  }

  const rows = catalog.map(item => {
    const [category, name] = item.key.split('/');
    const demo = `src/demo/${category}/${name}Demo.jsx`;
    const video = `public${item.meta.videoUrl}`;
    const og = `public/og${new URL(item.meta.docsUrl).pathname}.jpg`;
    const preset = `src/demo/${category}/presets/${name}.js`;
    const kinds = errorsByComponent.get(name) ?? [];
    const row = {
      key: item.key,
      demo: exists(root, demo),
      video: exists(root, video),
      og: exists(root, og),
      preset: exists(root, preset),
      presetsInvalid: kinds.includes('presets'),
      docsMismatch: kinds.some(kind => kind !== 'presets'),
      issues: []
    };
    if (!row.demo) row.issues.push('demo missing');
    if (!row.video) row.issues.push('video missing');
    if (!row.og) row.issues.push('og missing');
    if (row.presetsInvalid) row.issues.push('presets invalid');
    if (row.docsMismatch) row.issues.push('prop docs mismatch');
    return row;
  });

  const hidden = Object.entries(componentMetadata)
    .filter(([, meta]) => meta.hidden)
    .map(([key, meta]) => ({
      key,
      added: meta.added ?? null,
      days: meta.added ? Math.floor((Date.now() - Date.parse(meta.added)) / DAY_MS) : null
    }));

  return { rows, docs, hidden };
};

const tally = (rows, key) => rows.filter(row => row[key]).length;

const main = async () => {
  const { rows, docs, hidden } = await buildHealthReport();
  const failures = rows.filter(row => row.issues.length);
  const presetModules = rows.filter(row => row.preset).length;

  console.log(`component health — ${rows.length} components, ${rows.length - failures.length} clean`);
  console.log(`  demos        ${tally(rows, 'demo')}/${rows.length}`);
  console.log(`  videos       ${tally(rows, 'video')}/${rows.length}`);
  console.log(`  OG cards     ${tally(rows, 'og')}/${rows.length}`);
  console.log(`  presets      ${presetModules} modules, ${rows.filter(row => row.presetsInvalid).length} invalid`);
  console.log(
    `  prop docs    ${docs.components} components checked, ${rows.filter(row => row.docsMismatch).length} mismatched`
  );

  if (failures.length) {
    console.log(`\nFailures (${failures.length}):`);
    failures.forEach(row => console.log(`  ${row.key} — ${row.issues.join(', ')}`));
  }

  if (hidden.length) {
    console.log(`\nHidden (review at the quarterly refresh):`);
    hidden.forEach(item =>
      console.log(`  ${item.key} — added ${item.added ?? 'unknown'}${item.days === null ? '' : ` (${item.days} days)`}`)
    );
  }

  if (!failures.length) console.log('\nAll component health checks passed.');
  process.exitCode = failures.length ? 1 : 0;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
}
