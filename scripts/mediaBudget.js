#!/usr/bin/env node
/**
 * Size budget for the media library.
 *
 * A CDN bill scales with bytes; this keeps the repo (and any future bucket) inside the plan without
 * needing provider billing credentials in CI. Thresholds live in media.config.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'media.config.json'), 'utf8'));

const walk = dir =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

const bytesOf = dir => (fs.existsSync(dir) ? walk(dir).reduce((sum, file) => sum + fs.statSync(file).size, 0) : 0);
const mb = bytes => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const main = () => {
  const rows = config.paths.map(relative => ({
    path: relative,
    bytes: bytesOf(path.join(ROOT, relative))
  }));
  const total = rows.reduce((sum, row) => sum + row.bytes, 0);

  console.log('Media budget:');
  for (const row of rows.sort((a, b) => b.bytes - a.bytes)) {
    console.log(`  ${mb(row.bytes).padStart(10)}  ${row.path}`);
  }
  console.log(`  ${mb(total).padStart(10)}  total (warn ${mb(config.warnBytes)}, budget ${mb(config.budgetBytes)})`);

  if (total > config.budgetBytes) {
    console.error(
      `\nOver budget by ${mb(total - config.budgetBytes)}. Move the video library to a bucket (see MEDIA.md) or re-encode before raising media.config.json.`
    );
    process.exit(1);
  }
  if (total > config.warnBytes) {
    console.warn(`\nWarning: ${mb(config.warnBytes - total)} left before the media budget is exceeded.`);
  }
};

try {
  main();
} catch (error) {
  console.error(`Media budget error: ${error.message}`);
  process.exit(1);
}
