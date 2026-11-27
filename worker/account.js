const SESSION_DAYS = 30;
const MAX_FAVORITES = 300;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }
  });

const base64url = bytes => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64url = value => {
  const padded = value
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(value.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), char => char.charCodeAt(0));
};

const sign = async (value, secret) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign'
  ]);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
};

const verify = async (value, signature, secret) => {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'verify'
  ]);
  return crypto.subtle.verify('HMAC', key, fromBase64url(signature), encoder.encode(value));
};

export const createSession = async ({ id, login }, secret, now = Date.now()) => {
  const payload = base64url(
    encoder.encode(JSON.stringify({ uid: String(id), login, exp: Math.floor(now / 1000) + SESSION_DAYS * 86400 }))
  );
  return `${payload}.${base64url(await sign(payload, secret))}`;
};

export const verifySession = async (token, secret, now = Date.now()) => {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  try {
    if (!(await verify(payload, signature, secret))) return null;
    const data = JSON.parse(decoder.decode(fromBase64url(payload)));
    if (!data?.uid || !data?.exp || data.exp * 1000 <= now) return null;
    return { id: data.uid, login: typeof data.login === 'string' ? data.login : '' };
  } catch {
    return null;
  }
};

const cookies = request => {
  const result = {};
  for (const pair of (request.headers.get('Cookie') || '').split(';')) {
    const index = pair.indexOf('=');
    if (index > 0) result[pair.slice(0, index).trim()] = pair.slice(index + 1).trim();
  }
  return result;
};

const localOrigin = origin => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
const cookie = (name, value, { maxAge, origin }) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${localOrigin(origin) ? '' : '; Secure'}`;

const clearCookie = (name, origin) => cookie(name, '', { maxAge: 0, origin });
const redirect = (location, headers = []) => {
  const responseHeaders = new Headers({ Location: location });
  for (const header of headers) responseHeaders.append('Set-Cookie', header);
  return new Response(null, { status: 302, headers: responseHeaders });
};

const configured = env =>
  Boolean(env.DB && env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.SESSION_SECRET && env.APP_ORIGIN);

const sessionFor = async (request, env) => {
  const token = cookies(request).kinora_session;
  return token ? verifySession(token, env.SESSION_SECRET) : null;
};

const startsWithOrigin = (request, env) => {
  const origin = request.headers.get('Origin');
  return !origin || origin === env.APP_ORIGIN;
};

const validFavorite = key => typeof key === 'string' && key.length <= 120 && /^[A-Za-z]+\/[A-Za-z0-9]+$/.test(key);

const beginGithub = async (url, env) => {
  const state = base64url(crypto.getRandomValues(new Uint8Array(18)));
  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', `${env.APP_ORIGIN}/api/auth/github/callback`);
  authorize.searchParams.set('scope', 'read:user');
  authorize.searchParams.set('state', state);
  return redirect(authorize.toString(), [cookie('kinora_oauth_state', state, { maxAge: 600, origin: env.APP_ORIGIN })]);
};

const githubCallback = async (url, request, env) => {
  const state = cookies(request).kinora_oauth_state;
  if (!state || state !== url.searchParams.get('state')) {
    return redirect(`${env.APP_ORIGIN}/favorites?sync=error`, [clearCookie('kinora_oauth_state', env.APP_ORIGIN)]);
  }

  const code = url.searchParams.get('code');
  if (!code) {
    return redirect(`${env.APP_ORIGIN}/favorites?sync=error`, [clearCookie('kinora_oauth_state', env.APP_ORIGIN)]);
  }

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${env.APP_ORIGIN}/api/auth/github/callback`
    })
  });
  const tokenData = await tokenResponse.json().catch(() => null);
  if (!tokenResponse.ok || !tokenData?.access_token) {
    return redirect(`${env.APP_ORIGIN}/favorites?sync=error`, [clearCookie('kinora_oauth_state', env.APP_ORIGIN)]);
  }

  const userResponse = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokenData.access_token}`, 'User-Agent': 'kinora-favorites' }
  });
  const user = await userResponse.json().catch(() => null);
  if (!userResponse.ok || !user?.id) {
    return redirect(`${env.APP_ORIGIN}/favorites?sync=error`, [clearCookie('kinora_oauth_state', env.APP_ORIGIN)]);
  }

  const session = await createSession({ id: user.id, login: user.login }, env.SESSION_SECRET);
  return redirect(`${env.APP_ORIGIN}/favorites?sync=connected`, [
    clearCookie('kinora_oauth_state', env.APP_ORIGIN),
    cookie('kinora_session', session, { maxAge: SESSION_DAYS * 86400, origin: env.APP_ORIGIN })
  ]);
};

const handleFavorites = async (request, env) => {
  if (!startsWithOrigin(request, env)) return json({ error: 'Invalid origin.' }, 403);
  const session = await sessionFor(request, env);
  if (!session) return json({ error: 'Sign in first.' }, 401);

  if (request.method === 'GET') {
    const rows = await env.DB.prepare('SELECT component_key FROM favorites WHERE user_id = ? ORDER BY component_key')
      .bind(session.id)
      .all();
    return json({ components: (rows.results ?? []).map(row => row.component_key) });
  }

  if (request.method !== 'PUT') return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, PUT' });

  const raw = await request.text();
  if (raw.length > 64 * 1024) return json({ error: 'Favorite list is too large.' }, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'Expected JSON.' }, 400);
  }

  const components = Array.isArray(body?.components) ? [...new Set(body.components.filter(validFavorite))] : null;
  if (!components || components.length > MAX_FAVORITES) {
    return json({ error: `Send up to ${MAX_FAVORITES} valid component keys.` }, 400);
  }

  await env.DB.batch([
    env.DB.prepare('DELETE FROM favorites WHERE user_id = ?').bind(session.id),
    ...components.map(key =>
      env.DB.prepare('INSERT INTO favorites (user_id, component_key) VALUES (?, ?)').bind(session.id, key)
    )
  ]);
  return json({ components });
};

export const handleAccount = async (request, env, url) => {
  if (!configured(env)) {
    return json({ configured: false, error: 'Account sync is not configured on this deployment.' }, 503);
  }

  if (url.pathname === '/api/auth/github' && request.method === 'GET') return beginGithub(url, env);
  if (url.pathname === '/api/auth/github/callback' && request.method === 'GET')
    return githubCallback(url, request, env);

  if (url.pathname === '/api/auth/session' && request.method === 'GET') {
    const session = await sessionFor(request, env);
    return json({ signedIn: Boolean(session), login: session?.login ?? null });
  }

  if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
    if (!startsWithOrigin(request, env)) return json({ error: 'Invalid origin.' }, 403);
    return json({ signedIn: false }, 200, { 'Set-Cookie': clearCookie('kinora_session', env.APP_ORIGIN) });
  }

  if (url.pathname === '/api/favorites') return handleFavorites(request, env);
  return json({ error: 'Not found.' }, 404);
};
