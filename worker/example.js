/**
 * Optional AI usage-example endpoint.
 *
 * The site ships without an LLM provider: `OPENAI_API_KEY` must be set as a Worker secret and the
 * browser build needs `VITE_AI_EXAMPLES=1` for the button to appear. `AI_BASE_URL` and `AI_MODEL`
 * can point at any OpenAI-compatible API. Requests are limited per IP per isolate; the endpoint is
 * a convenience, not an authenticated product surface.
 */
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 8;
const MAX_PROPS_BYTES = 4000;
const hits = new Map();

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra }
  });

const clientKey = request =>
  request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

const isLimited = request => {
  const key = clientKey(request);
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(time => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_REQUESTS;
};

const systemPrompt = `You write one minimal, correct React usage example for a Kinora component.
Return only the JSX for a function component, with no markdown fences and no explanation.
Use the documented props and the user's values. Import the component from "./<Component>".
Keep it under 30 lines.`;

const userPrompt = (component, props) => `Component: ${component}
Current prop values (use only these documented props): ${JSON.stringify(props)}

Write a self-contained example component named ${component}Example that renders <${component} /> with
these settings. Include a short comment only where a prop's purpose is not obvious.`;

export const handleExample = async (request, env) => {
  if (request.method !== 'POST') {
    return json({ error: 'Use POST.' }, 405, { Allow: 'POST' });
  }

  if (!env?.OPENAI_API_KEY) {
    return json(
      {
        error:
          'AI examples are not configured on this deployment. Set OPENAI_API_KEY as a Worker secret and build with VITE_AI_EXAMPLES=1.'
      },
      501
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'The request body must be JSON.' }, 400);
  }

  const component = typeof body?.component === 'string' ? body.component.trim() : '';
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(component)) {
    return json({ error: 'A valid component name is required.' }, 400);
  }

  const props = body?.props && typeof body.props === 'object' && !Array.isArray(body.props) ? body.props : {};
  const propsJson = JSON.stringify(props);
  if (propsJson.length > MAX_PROPS_BYTES) {
    return json({ error: 'The selected props are too large to send.' }, 413);
  }

  if (isLimited(request)) {
    return json({ error: 'Too many example requests. Try again later.' }, 429);
  }

  const baseUrl = (env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  let upstream;
  try {
    upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: env.AI_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 500,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt(component, JSON.parse(propsJson)) }
        ]
      })
    });
  } catch {
    return json({ error: 'The AI provider could not be reached.' }, 502);
  }

  if (!upstream.ok) {
    return json({ error: 'The AI provider rejected the request.' }, 502);
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return json({ error: 'The AI provider returned an unreadable response.' }, 502);
  }

  const example = data?.choices?.[0]?.message?.content
    ?.trim()
    .replace(/^```(?:jsx|tsx|javascript|typescript)?\s*/i, '')
    .replace(/\s*```$/, '');

  if (!example) {
    return json({ error: 'The AI provider returned an empty example.' }, 502);
  }

  return json({ component, example });
};
