/**
 * Optional Pro registry: `/r/pro/<name>.json`, licence-gated.
 *
 * Premium blocks live in `pro-src/` (gitignored) and are compiled by `scripts/buildProRegistry.js`
 * into `pro-registry/index.js`, which this Worker bundles. They are deliberately *not* static
 * assets: everything under `public/` or `dist/` is served to anyone who guesses the URL, so a Pro
 * item that shipped there would not be paid content at all.
 *
 * The licence travels as `Authorization: Bearer <key>` (or `X-Kinora-License`) — the shadcn CLI
 * attaches it from `KINORA_PRO_LICENSE` through a `registries` entry in `components.json`. Only a
 * SHA-256 hash is stored in `pro_licenses`; the key itself is never written, logged or echoed.
 *
 * Without a `DB` binding the route answers 503, like the other optional D1 surfaces.
 */

import { hashLicenseKey } from '../src/utils/licence.js';
import { proCatalogue } from '../pro-registry/index.js';

const WINDOW_MS = 60 * 60 * 1000;
const MAX_FAILURES = 20;
const CACHE_MS = 60 * 1000;
const TOUCH_MS = 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

/** @type {Map<string, number[]>} */
const failures = new Map();
/** @type {Map<string, { row: any, checkedAt: number }>} */
const licences = new Map();

const HINT =
  'Set KINORA_PRO_LICENSE in .env.local, then add to components.json: ' +
  '{"registries":{"@kinora-pro":{"url":"https://kinora.dev/r/pro/{name}.json",' +
  '"headers":{"Authorization":"Bearer ${KINORA_PRO_LICENSE}"}}}}';

const GATED_HEADERS = {
  'Cache-Control': 'no-store',
  Vary: 'Authorization',
  'X-Robots-Tag': 'noindex'
};

/**
 * @param {unknown} body
 * @param {number} [status]
 * @param {Record<string, string>} [headers]
 * @returns {Response}
 */
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...GATED_HEADERS, ...headers }
  });

/**
 * @param {Request} request
 * @returns {string}
 */
const clientKey = request =>
  request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

/**
 * Count a failed attempt and report whether this caller has spent its budget.
 *
 * @param {Request} request
 * @returns {boolean}
 */
const recordFailure = request => {
  const key = clientKey(request);
  const now = Date.now();
  const recent = (failures.get(key) ?? []).filter(time => now - time < WINDOW_MS);
  recent.push(now);
  if (failures.size > 5000) failures.clear();
  failures.set(key, recent);
  return recent.length > MAX_FAILURES;
};

/** @param {Request} request */
const clearFailures = request => failures.delete(clientKey(request));

/**
 * Pull the key off a request. A query parameter is never accepted: URLs end up in logs and Referer
 * headers, and a licence that leaks that way is gone.
 *
 * @param {Request} request
 * @returns {string}
 */
const licenceFromRequest = request => {
  const header = request.headers.get('Authorization') ?? '';
  const bearer = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (bearer) return bearer[1];

  const custom = request.headers.get('X-Kinora-License');
  return custom ? custom.trim() : '';
};

/**
 * One D1 lookup per key per minute per isolate. A multi-item install makes one request per file,
 * so this matters; revoked keys stay revoked for at most a minute after the cache expires.
 *
 * @param {any} db
 * @param {string} hash
 * @returns {Promise<any>}
 */
const licenceRow = async (db, hash) => {
  const cached = licences.get(hash);
  if (cached && cached.checkedAt + CACHE_MS > Date.now()) return cached.row;

  const row = await db
    .prepare('SELECT plan, seats, expires_at, revoked_at, last_used_at FROM pro_licenses WHERE key_hash = ?')
    .bind(hash)
    .first();

  if (licences.size > MAX_CACHE_ENTRIES) licences.clear();
  licences.set(hash, { row: row ?? null, checkedAt: Date.now() });
  return row ?? null;
};

/**
 * @typedef {{ ok: true, plan: string } | { ok: false, status: number, message: string }} LicenceCheck
 */

/**
 * @param {any} db
 * @param {string} key
 * @param {number} now
 * @returns {Promise<LicenceCheck>}
 */
const checkLicense = async (db, key, now) => {
  const hash = await hashLicenseKey(key);
  const row = await licenceRow(db, hash);

  if (!row) return { ok: false, status: 403, message: 'That Pro licence key is not recognised.' };
  if (row.revoked_at) return { ok: false, status: 403, message: 'That Pro licence key has been revoked.' };
  if (row.expires_at && row.expires_at <= now) {
    const date = new Date(row.expires_at).toISOString().slice(0, 10);
    return { ok: false, status: 403, message: `That Pro licence expired on ${date}.` };
  }

  if (!row.last_used_at || now - row.last_used_at > TOUCH_MS) {
    await db.prepare('UPDATE pro_licenses SET last_used_at = ? WHERE key_hash = ?').bind(now, hash).run();
    row.last_used_at = now;
  }

  return { ok: true, plan: typeof row.plan === 'string' ? row.plan : 'solo' };
};

/**
 * `/r/pro/index.json` → `index`, `/r/pro/pricing-02.json` → `pricing-02`. Anything that is not a
 * plain item name is rejected before it reaches the catalogue.
 *
 * @param {string} pathname
 * @returns {string | null}
 */
const itemName = pathname => {
  const tail = pathname.slice('/r/pro/'.length);
  if (!tail.endsWith('.json')) return null;
  const name = tail.slice(0, -'.json'.length);
  return /^[a-z0-9][a-z0-9-]*$/.test(name) ? name : null;
};

/**
 * The Pro index mirrors `/r/registry.json`: metadata only, so a CLI can list what is available
 * without downloading every item body.
 *
 * @param {{ items: any[] }} catalogue
 */
const catalogueIndex = catalogue => ({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: '@kinora-pro',
  homepage: 'https://kinora.dev',
  items: catalogue.items.map(item => ({
    name: item.name,
    title: item.title,
    description: item.description,
    type: item.type,
    category: item.category
  }))
});

/**
 * @param {Request} request
 * @param {any} env
 * @param {URL} url
 * @param {{ items: any[] }} [catalogue]
 * @returns {Promise<Response>}
 */
export const handleProRegistry = async (request, env, url, catalogue = proCatalogue) => {
  if (request.method !== 'GET') {
    return json({ error: 'Use GET.' }, 405, { Allow: 'GET' });
  }

  const key = licenceFromRequest(request);
  if (!key) {
    return json({ error: 'A Pro licence key is required.', hint: HINT }, 401, { 'WWW-Authenticate': 'Bearer' });
  }

  if (!env?.DB) {
    return json(
      {
        error:
          'The Pro registry is not configured on this deployment. Bind a D1 database as DB and apply worker/schema.sql.'
      },
      503
    );
  }

  const now = Date.now();
  let result;
  try {
    result = await checkLicense(env.DB, key, now);
  } catch {
    return json({ error: 'The licence store could not be read.' }, 503);
  }

  if (!result.ok) {
    if (recordFailure(request)) {
      return json({ error: 'Too many failed licence attempts. Try again later.' }, 429);
    }
    return json({ error: result.message, hint: 'Keys are per purchase and cannot be shared.' }, result.status);
  }

  clearFailures(request);

  const name = itemName(url.pathname);
  if (!name) {
    return json({ error: 'Expected /r/pro/<name>.json.' }, 400);
  }
  if (name === 'index') {
    return json(catalogueIndex(catalogue));
  }

  const item = catalogue.items.find(entry => entry.name === name);
  if (!item) {
    return json({ error: `No Pro item named "${name}".` }, 404);
  }

  return json(item);
};
