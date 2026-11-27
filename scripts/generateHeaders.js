#!/usr/bin/env node
/**
 * Writes `public/_headers` so Cloudflare applies the same policy to static assets.
 *
 * Workers static assets are served before the Worker runs by default, so headers set in
 * `worker/index.js` only reach responses the Worker generates (redirects, non-asset 404s).
 * The `_headers` file is the only way to attach them to every static file, and it is generated from
 * `worker/securityHeaders.js` so the two cannot drift.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { SECURITY_HEADERS } from '../worker/securityHeaders.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGET = path.join(ROOT, 'public', '_headers');

const main = () => {
  const lines = ['/*', ...Object.entries(SECURITY_HEADERS).map(([name, value]) => `  ${name}: ${value}`), ''];
  fs.writeFileSync(TARGET, lines.join('\n'));
  console.log(`Headers: wrote public/_headers (${Object.keys(SECURITY_HEADERS).length} headers for /*)`);
};

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
