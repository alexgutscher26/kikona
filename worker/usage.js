import { findComponentBySlug } from '../src/utils/routeMatch.js';

const WINDOW_MS = 60_000;
const MAX_WRITES = 10;
const hits = new Map();

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });

const knownPath = path =>
  typeof path === 'string' &&
  path.length <= 120 &&
  /^\/[a-z0-9-]+\/[a-z0-9-]+$/.test(path) &&
  findComponentBySlug(path.split('/').at(-1))?.path === path;

const sameOrigin = (request, env) => {
  const origin = request.headers.get('Origin');
  return !origin || !env.APP_ORIGIN || origin === env.APP_ORIGIN;
};

const rateLimited = request => {
  const ip =
    request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset <= now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  if (hits.size > 5000) hits.clear();
  return entry.count > MAX_WRITES;
};

export const handleUsage = async (request, env, url) => {
  if (!env.DB) return json({ configured: false, error: 'Usage counters are not configured on this deployment.' }, 503);

  if (request.method === 'GET') {
    const path = url.searchParams.get('path');
    if (!knownPath(path)) return json({ error: 'Unknown component.' }, 400);
    const row = await env.DB.prepare('SELECT views FROM component_usage WHERE path = ?').bind(path).first();
    return json({ path, views: Number(row?.views) || 0 });
  }

  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST' });
  if (!sameOrigin(request, env)) return json({ error: 'Invalid origin.' }, 403);
  if (rateLimited(request)) return json({ error: 'Too many requests.' }, 429);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Expected JSON.' }, 400);
  }
  if (!knownPath(body?.path)) return json({ error: 'Unknown component.' }, 400);

  await env.DB.prepare(
    'INSERT INTO component_usage (path, views) VALUES (?, 1) ON CONFLICT(path) DO UPDATE SET views = views + 1'
  )
    .bind(body.path)
    .run();
  const row = await env.DB.prepare('SELECT views FROM component_usage WHERE path = ?').bind(body.path).first();
  return json({ path: body.path, views: Number(row?.views) || 0 });
};
