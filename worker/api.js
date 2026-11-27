const CATALOGUE_PATH = '/mcp/catalogue.json';
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

let cataloguePromise = null;

export const resetPublicApiCache = () => {
  cataloguePromise = null;
};

const json = (body, { status = 200, cache = 'public, max-age=300' } = {}) =>
  Response.json(body, {
    status,
    headers: {
      ...CORS_HEADERS,
      'Cache-Control': cache
    }
  });

const loadCatalogue = async env => {
  if (!cataloguePromise) {
    cataloguePromise = (async () => {
      if (!env?.ASSETS?.fetch) throw new Error('Assets binding is unavailable');
      const response = await env.ASSETS.fetch(new Request(`https://kinora.dev${CATALOGUE_PATH}`));
      if (!response.ok) throw new Error(`Catalogue request failed (${response.status})`);
      const data = await response.json();
      if (!data || !Array.isArray(data.components)) throw new Error('Catalogue has no components array');
      return data;
    })().catch(error => {
      cataloguePromise = null;
      throw error;
    });
  }
  return cataloguePromise;
};

const summarize = component => ({
  name: component.name,
  title: component.title,
  slug: component.slug,
  path: component.path,
  docsUrl: component.docsUrl,
  category: component.category,
  categorySlug: component.categorySlug,
  description: component.description,
  tags: component.tags || [],
  poster: component.poster,
  added: component.added,
  updated: component.updated,
  dependencies: component.dependencies || [],
  variants: Object.fromEntries(
    Object.entries(component.variants || {}).map(([variant, details]) => [
      variant,
      {
        shadcn: details.shadcn || null,
        jsrepo: details.jsrepo || null,
        dependencies: details.dependencies || []
      }
    ])
  )
});

const tokens = query =>
  query
    .toLowerCase()
    .split(/[^a-z0-9@.#+-]+/)
    .filter(token => token.length > 1)
    .slice(0, 12);

const scoreComponent = (component, queryTokens) => {
  const name = String(component.name || '').toLowerCase();
  const title = String(component.title || '').toLowerCase();
  const description = String(component.description || '').toLowerCase();
  const category = String(component.category || '').toLowerCase();
  const path = String(component.path || '').toLowerCase();
  const tags = (component.tags || []).map(tag => String(tag).toLowerCase());

  let score = 0;
  for (const token of queryTokens) {
    if (name.includes(token)) score += 12;
    if (title.includes(token)) score += 10;
    if (tags.some(tag => tag.includes(token))) score += 7;
    if (category.includes(token)) score += 3;
    if (path.includes(token)) score += 2;
    if (description.includes(token)) score += 1;
  }
  return score;
};

const search = (catalogue, query, categoryFilter, limit) => {
  const queryTokens = tokens(query);
  if (queryTokens.length === 0) return [];

  return catalogue.components
    .filter(component => {
      if (!categoryFilter) return true;
      const category = String(component.categorySlug || component.category || '').toLowerCase();
      return category === categoryFilter;
    })
    .map(component => ({ component, score: scoreComponent(component, queryTokens) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.component.title.localeCompare(b.component.title))
    .slice(0, limit)
    .map(item => summarize(item.component));
};

export const handlePublicApi = async (request, env, url) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ error: 'Method not allowed' }, { status: 405, cache: 'no-store' });
  }

  let catalogue;
  try {
    catalogue = await loadCatalogue(env);
  } catch {
    return json({ error: 'The catalogue is temporarily unavailable' }, { status: 503, cache: 'no-store' });
  }

  if (url.pathname === '/api/components.json') {
    const components = catalogue.components.map(summarize);
    return json({
      version: catalogue.version || 1,
      count: components.length,
      components
    });
  }

  if (url.pathname === '/api/search') {
    const query = (url.searchParams.get('q') || '').trim();
    if (!query)
      return json({ error: 'Add a q parameter, for example /api/search?q=glow' }, { status: 400, cache: 'no-store' });
    if (query.length > 200) return json({ error: 'The q parameter is too long' }, { status: 400, cache: 'no-store' });

    const category = (url.searchParams.get('category') || '').trim().toLowerCase();
    const requestedLimit = Number.parseInt(url.searchParams.get('limit') || '10', 10);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 10;
    const results = search(catalogue, query, category, limit);

    return json(
      {
        query,
        category: category || null,
        count: results.length,
        results
      },
      { cache: 'public, max-age=60' }
    );
  }

  return json({ error: 'Not found' }, { status: 404, cache: 'no-store' });
};
