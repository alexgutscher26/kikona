import { findComponentBySlug } from '../src/utils/routeMatch.js';
import { REMOVED_ROUTES } from '../src/constants/removedRoutes.js';
import { handleMcp } from './mcp.js';
import { handleExample } from './example.js';
import { handleAccount } from './account.js';
import { handleUsage } from './usage.js';
import { handlePublicApi } from './api.js';
import { handleProRegistry } from './pro.js';
import { withSecurityHeaders } from './securityHeaders.js';

const RESERVED_PREFIXES = new Set(['tools', 'guides', 'c', 'r', 'embed', 'assets', 'og', 'api']);
const IMMUTABLE_PREFIXES = ['/assets/video/', '/assets/fonts/'];

const withImmutableCache = (response, pathname) => {
  if (!response.ok || !IMMUTABLE_PREFIXES.some(prefix => pathname.startsWith(prefix))) return response;
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
};

const health = () =>
  Response.json(
    { status: 'ok', service: 'kinora', time: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } }
  );

const escapeHtml = value =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const gone = path =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Component removed</title></head><body><main><h1>This component was removed</h1><p><code>${escapeHtml(path)}</code> is not part of Kinora any more.</p><p><a href="/get-started/index">Browse the current components</a> or <a href="/">start from the homepage</a>.</p></main></body></html>`,
    {
      status: 410,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex'
      }
    }
  );

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return withSecurityHeaders(health());
    }

    if (url.pathname === '/mcp' || url.pathname === '/mcp/') {
      return withSecurityHeaders(await handleMcp(request, env, url));
    }

    // Licence-gated Pro registry. Never a static asset: see worker/pro.js.
    if (url.pathname.startsWith('/r/pro/')) {
      return withSecurityHeaders(await handleProRegistry(request, env, url));
    }

    if (url.pathname === '/api/components.json' || url.pathname === '/api/search') {
      return withSecurityHeaders(await handlePublicApi(request, env, url));
    }

    if (url.pathname === '/api/example') {
      return withSecurityHeaders(await handleExample(request, env));
    }

    if (url.pathname === '/api/usage') {
      return withSecurityHeaders(await handleUsage(request, env, url));
    }

    if (url.pathname === '/api/favorites' || url.pathname.startsWith('/api/auth/')) {
      return withSecurityHeaders(await handleAccount(request, env, url));
    }

    // Embeds are client-rendered by the SPA; serve the shell and let the
    // /embed/:category/:subcategory route pick the demo.
    if (url.pathname.startsWith('/embed/') && (request.method === 'GET' || request.method === 'HEAD')) {
      const shell = await env.ASSETS.fetch(new Request(new URL('/', url), request));
      return withSecurityHeaders(shell, { embeddable: true });
    }

    const removed = REMOVED_ROUTES[url.pathname];
    if (removed !== undefined) {
      return withSecurityHeaders(
        removed ? Response.redirect(new URL(removed, url).toString(), 301) : gone(url.pathname)
      );
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
      const segments = url.pathname.split('/').filter(Boolean);
      const isAlias =
        segments.length === 1 ||
        (segments.length === 2 && !RESERVED_PREFIXES.has(segments[0])) ||
        (segments.length === 3 && segments[0] === 'c');
      const match = isAlias ? findComponentBySlug(segments.at(-1)) : null;
      if (match) {
        const destination = `${segments[0] === 'c' && segments.length === 3 ? '/c' : ''}${match.path}`;
        if (url.pathname !== destination) {
          url.pathname = destination;
          return withSecurityHeaders(Response.redirect(url.toString(), 301));
        }
      }
    }
    const response = await env.ASSETS.fetch(request);
    return withSecurityHeaders(withImmutableCache(response, url.pathname), {
      embeddable: url.pathname.startsWith('/embed/')
    });
  }
};
