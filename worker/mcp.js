/**
 * Kinora MCP server — a stateless Streamable HTTP endpoint at `/mcp`.
 *
 * Tools are read-only and served from `public/mcp/catalogue.json` (generated at build time), so an
 * agent can search the catalogue, read a component's full prop schema and get the exact install
 * command without cloning anything. No sessions, auth or user data.
 */
const PROTOCOL_VERSION = '2025-06-18';
const SERVER_INFO = { name: 'kinora', version: '1.0.0' };
const CATALOGUE_PATH = '/mcp/catalogue.json';
const CATEGORIES = ['Animations', 'Backgrounds', 'Components', 'Text Animations', 'Micro'];
const VARIANT_ENUM = ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW'];

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Mcp-Protocol-Version, Mcp-Session-Id',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id'
};

const TOOL_DEFINITIONS = [
  {
    name: 'search_components',
    title: 'Search Kinora components',
    description:
      'Search the Kinora catalogue by what a component does, its category or its tags. Use this to find backgrounds, text animations, components, micro-interactions and cursor effects for a React project.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Natural-language description, for example "dark glowing background" or "typewriter heading".'
        },
        category: {
          type: 'string',
          enum: CATEGORIES,
          description: 'Optional category filter.'
        },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 5 }
      },
      required: ['query'],
      additionalProperties: false
    }
  },
  {
    name: 'get_component',
    title: 'Get a Kinora component',
    description:
      'Return one component with its description, tags, full documented prop schema (name, type, default, description) and install commands for all four variants.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Component name or slug, for example "Silk" or "silk".' }
      },
      required: ['name'],
      additionalProperties: false
    }
  },
  {
    name: 'get_install_command',
    title: 'Get a Kinora install command',
    description:
      'Return the shadcn or jsrepo install command for one component and variant. Prefer this over inventing a registry URL.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Component name or slug, for example "SplitText".' },
        variant: {
          type: 'string',
          enum: VARIANT_ENUM,
          default: 'TS-TW',
          description: 'JavaScript or TypeScript, styled with CSS or Tailwind.'
        },
        cli: { type: 'string', enum: ['shadcn', 'jsrepo'], default: 'shadcn' }
      },
      required: ['name'],
      additionalProperties: false
    }
  }
];

class McpError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS_HEADERS, ...extra }
  });

const rpcResult = (id, result) => json({ jsonrpc: '2.0', id, result });

const rpcError = (id, code, message) => json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

let cachedCatalogue = null;

const loadCatalogue = async (env, url) => {
  if (cachedCatalogue) return cachedCatalogue;
  if (!env?.ASSETS?.fetch) throw new McpError(-32603, 'The catalogue is unavailable.');
  const response = await env.ASSETS.fetch(
    new Request(new URL(CATALOGUE_PATH, url), { headers: { accept: 'application/json' } })
  );
  if (!response.ok) throw new McpError(-32603, 'The catalogue is unavailable.');
  const data = await response.json();
  cachedCatalogue = data.components ?? [];
  return cachedCatalogue;
};

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'for',
  'from',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'with',
  'find',
  'show',
  'give',
  'need',
  'want',
  'looking',
  'something',
  'some',
  'any',
  'page',
  'site',
  'website'
]);

const CATEGORY_HINTS = {
  animation: 'Animations',
  animations: 'Animations',
  background: 'Backgrounds',
  backgrounds: 'Backgrounds',
  component: 'Components',
  components: 'Components',
  micro: 'Micro',
  interaction: 'Micro',
  interactions: 'Micro',
  button: 'Micro',
  cursor: 'Animations',
  text: 'Text Animations',
  typography: 'Text Animations'
};

const tokensOf = query =>
  String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(token => token.length > 1 && !STOP_WORDS.has(token));

const categoryFrom = (query, explicit) => {
  if (explicit) return explicit;
  const tokens = String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/);
  for (const token of tokens) if (CATEGORY_HINTS[token]) return CATEGORY_HINTS[token];
  return null;
};

const searchComponents = (components, { query, category, limit = 5 }) => {
  const tokens = tokensOf(query);
  const requestedCategory = categoryFrom(query, category);
  const phrase = String(query || '')
    .toLowerCase()
    .trim();

  const results = [];
  for (const component of components) {
    if (requestedCategory && component.category !== requestedCategory) continue;

    const name = component.name.toLowerCase();
    const title = component.title.toLowerCase();
    const tags = (component.tags || []).map(tag => tag.toLowerCase());
    const description = component.description.toLowerCase();
    const reasons = [];
    let score = 0;
    let missed = 0;

    if (phrase && (name === phrase || title === phrase)) {
      score += 100;
      reasons.push('exact name');
    } else if (phrase.length > 2 && (name.includes(phrase) || description.includes(phrase))) {
      score += 40;
      reasons.push('phrase');
    }

    for (const token of tokens) {
      if (name === token) {
        score += 40;
        reasons.push(`name:${token}`);
      } else if (name.includes(token) || title.includes(token)) {
        score += 24;
        reasons.push(`name:${token}`);
      } else if (tags.some(tag => tag.includes(token))) {
        score += 18;
        reasons.push(`tag:${token}`);
      } else if (description.includes(token)) {
        score += 6;
        reasons.push(`description:${token}`);
      } else {
        missed += 1;
      }
    }

    if (tokens.length && missed === tokens.length) continue;
    if (!tokens.length && !requestedCategory) continue;
    score -= missed * 2;
    if (requestedCategory) {
      score += 10;
      reasons.push(`category:${component.category}`);
    }
    if (score <= 0) continue;

    results.push({
      name: component.name,
      title: component.title,
      category: component.category,
      description: component.description,
      tags: component.tags,
      path: component.path,
      docsUrl: component.docsUrl,
      install: component.variants['TS-TW'].shadcn,
      score,
      reasons: [...new Set(reasons)].slice(0, 5)
    });
  }

  return results
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, Math.min(Math.max(limit, 1), 20));
};

const findComponent = (components, name) => {
  const needle = String(name || '')
    .toLowerCase()
    .trim();
  if (!needle) return null;
  return (
    components.find(component => component.name.toLowerCase() === needle) ??
    components.find(component => component.slug.toLowerCase() === needle) ??
    components.find(component => component.title.toLowerCase() === needle) ??
    components.find(component => component.name.toLowerCase().includes(needle)) ??
    null
  );
};

const publicComponent = component => ({
  name: component.name,
  title: component.title,
  slug: component.slug,
  category: component.category,
  description: component.description,
  tags: component.tags,
  path: component.path,
  docsUrl: component.docsUrl,
  poster: component.poster,
  dependencies: component.dependencies,
  variants: component.variants,
  props: component.props
});

const callTool = async (name, args, env, url) => {
  const components = await loadCatalogue(env, url);

  if (name === 'search_components') {
    if (typeof args.query !== 'string' || !args.query.trim()) {
      throw new McpError(-32602, 'search_components needs a non-empty "query".');
    }
    if (args.category && !CATEGORIES.includes(args.category)) {
      throw new McpError(-32602, `Unknown category "${args.category}".`);
    }
    const results = searchComponents(components, args);
    return {
      content: [{ type: 'text', text: JSON.stringify({ query: args.query, results }, null, 2) }],
      structuredContent: { results },
      isError: false
    };
  }

  if (name === 'get_component') {
    const component = findComponent(components, args.name);
    if (!component) {
      return {
        content: [{ type: 'text', text: `No Kinora component named "${args.name}". Try search_components first.` }],
        isError: true
      };
    }
    const payload = publicComponent(component);
    return {
      content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
      isError: false
    };
  }

  if (name === 'get_install_command') {
    const component = findComponent(components, args.name);
    if (!component) {
      return {
        content: [{ type: 'text', text: `No Kinora component named "${args.name}".` }],
        isError: true
      };
    }
    const variant = args.variant ?? 'TS-TW';
    const cli = args.cli ?? 'shadcn';
    if (!VARIANT_ENUM.includes(variant) || !['shadcn', 'jsrepo'].includes(cli)) {
      throw new McpError(-32602, 'Unknown variant or CLI.');
    }
    const payload = {
      component: component.name,
      variant,
      cli,
      command: component.variants[variant][cli],
      dependencies: component.variants[variant].dependencies,
      docsUrl: component.docsUrl
    };
    return {
      content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
      isError: false
    };
  }

  throw new McpError(-32602, `Unknown tool "${name}".`);
};

const dispatch = async (message, env, url) => {
  const { id, method, params } = message;
  if (typeof method !== 'string') throw new McpError(-32600, 'Invalid JSON-RPC request.');

  if (method.startsWith('notifications/')) return null;

  if (method === 'initialize') {
    return rpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: SERVER_INFO,
      instructions:
        'Search the Kinora React component catalogue, read prop schemas and get install commands. Components are installed with the shadcn or jsrepo CLI; docs live at https://kinora.dev.'
    });
  }

  if (method === 'ping') return rpcResult(id, {});

  if (method === 'tools/list') return rpcResult(id, { tools: TOOL_DEFINITIONS });

  if (method === 'tools/call') {
    if (!params || typeof params.name !== 'string') throw new McpError(-32602, 'tools/call needs a tool name.');
    const result = await callTool(params.name, params.arguments ?? {}, env, url);
    return rpcResult(id, result);
  }

  throw new McpError(-32601, `Method not found: ${method}`);
};

export const handleMcp = async (request, env, url) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (request.method !== 'POST') {
    return json(
      { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'This MCP endpoint accepts POST.' } },
      405,
      { Allow: 'POST, OPTIONS' }
    );
  }

  let message;
  try {
    message = await request.json();
  } catch {
    return rpcError(null, -32700, 'Parse error: the request body is not JSON.');
  }

  if (!message || Array.isArray(message) || typeof message !== 'object') {
    return rpcError(null, -32600, 'Invalid JSON-RPC request.');
  }

  try {
    const response = await dispatch(message, env, url);
    if (!response) return new Response(null, { status: 202, headers: CORS_HEADERS });
    return response;
  } catch (error) {
    if (error instanceof McpError) return rpcError(message.id, error.code, error.message);
    return rpcError(message.id, -32603, 'Internal error.');
  }
};
