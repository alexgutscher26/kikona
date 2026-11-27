#!/usr/bin/env node
/**
 * Writes `public/_headers` so Cloudflare applies the same policy to static assets.
 *
 * Workers static assets are served before the Worker runs by default, so headers set in
 * `worker/index.js` only reach responses the Worker generates (redirects, non-asset 404s).
 * The `_headers` file is the only way to attach them to every static file, and it is generated from
 * `worker/securityHeaders.js` so the two cannot drift.
 *
 * Cache rules: Cloudflare joins duplicate headers with a comma, so a narrower rule cannot simply
 * override `Cache-Control` from `/*`. It detaches the inherited value first (`! Cache-Control`) and
 * then sets its own. Keep broad rules before narrow ones.
 */
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { isDryRun, writeGenerated } from './dryRun.js';
import { SECURITY_HEADERS } from '../worker/securityHeaders.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGET = path.join(ROOT, 'public', '_headers');

const CACHE_RULES = [
  // HTML documents (and anything else without a narrower rule) revalidate on every load.
  ['/*', ['Cache-Control: no-cache']],
  // Images, posters and audio in the public folder: stable names, short-lived cache.
  // CORS is open here because the live sandbox loads the app's module scripts
  // and fonts from an opaque-origin iframe, where every fetch is cross-origin.
  ['/assets/*', ['Access-Control-Allow-Origin: *', '! Cache-Control', 'Cache-Control: public, max-age=86400']],
  // Preview clips are large; their names do not change, so replacing one needs a purge.
  ['/assets/video/*', ['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable']],
  // Vite emits content-hashed bundles under /assets, so these can never go stale.
  ['/assets/*.js', ['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable']],
  ['/assets/*.css', ['! Cache-Control', 'Cache-Control: public, max-age=31536000, immutable']],
  // Registry JSON is consumed by the shadcn/jsrepo CLIs; a short TTL keeps fixes quick to reach.
  ['/r/*', ['! Cache-Control', 'Cache-Control: public, max-age=300']],
  // The MCP catalogue is read by browser-based agents and the Figma plugin, so it needs CORS.
  // Both change only on deploy and may be cached briefly.
  ['/mcp/*', ['Access-Control-Allow-Origin: *', '! Cache-Control', 'Cache-Control: public, max-age=300']]
];

const main = () => {
  const blocks = CACHE_RULES.map(([pattern, lines]) => {
    const headers =
      pattern === '/*' ? Object.entries(SECURITY_HEADERS).map(([name, value]) => `${name}: ${value}`) : [];
    return [pattern, ...[...headers, ...lines].map(line => `  ${line}`)].join('\n');
  });

  const contents = `${blocks.join('\n\n')}\n`;
  const dryRun = isDryRun();
  writeGenerated(TARGET, contents, dryRun);
  console.log(
    `${dryRun ? '[dry-run] would write' : 'Headers: wrote'} public/_headers (${Object.keys(SECURITY_HEADERS).length} security headers, ${CACHE_RULES.length} cache rules)`
  );
};

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
