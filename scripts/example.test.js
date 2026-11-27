import assert from 'node:assert/strict';
import test from 'node:test';

import { handleExample } from '../worker/example.js';

const request = (body, headers = {}) =>
  new Request('https://kinora.dev/api/example', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });

test('is off without a provider key', async () => {
  const response = await handleExample(request({ component: 'Silk', props: {} }), {});
  assert.equal(response.status, 501);
  assert.match((await response.json()).error, /OPENAI_API_KEY/);
});

test('rejects non-POST and malformed component names', async () => {
  const get = await handleExample(new Request('https://kinora.dev/api/example'), { OPENAI_API_KEY: 'test' });
  assert.equal(get.status, 405);

  for (const component of ['', 'Silk; drop table', '<Silk>', '1Silk']) {
    const response = await handleExample(request({ component, props: {} }), { OPENAI_API_KEY: 'test' });
    assert.equal(response.status, 400, component);
  }
});

test('generates an example and strips markdown fences', async () => {
  const original = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, options, body: JSON.parse(options.body) };
    return Response.json({
      choices: [{ message: { content: '```jsx\nfunction SilkExample() {\n  return <Silk speed={2} />;\n}\n```' } }]
    });
  };

  try {
    const response = await handleExample(
      request({ component: 'Silk', props: { speed: 2 } }, { 'cf-connecting-ip': '203.0.113.10' }),
      { OPENAI_API_KEY: 'test-key', AI_MODEL: 'test-model' }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.match(body.example, /^function SilkExample/);
    assert.doesNotMatch(body.example, /```/);
    assert.equal(captured.url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(captured.body.model, 'test-model');
    assert.match(captured.body.messages[1].content, /"speed":2/);
    assert.equal(captured.options.headers.Authorization, 'Bearer test-key');
  } finally {
    globalThis.fetch = original;
  }
});

test('reports provider failures without leaking the key', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('upstream error', { status: 500 });
  try {
    const response = await handleExample(
      request({ component: 'Silk', props: {} }, { 'cf-connecting-ip': '203.0.113.11' }),
      {
        OPENAI_API_KEY: 'super-secret'
      }
    );
    const text = await response.text();
    assert.equal(response.status, 502);
    assert.doesNotMatch(text, /super-secret/);
  } finally {
    globalThis.fetch = original;
  }
});

test('rate limits one client', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content: '<Silk />' } }] });
  try {
    const headers = { 'cf-connecting-ip': '198.51.100.99' };
    for (let index = 0; index < 8; index += 1) {
      const response = await handleExample(request({ component: 'Silk', props: {} }, headers), {
        OPENAI_API_KEY: 'test'
      });
      assert.equal(response.status, 200);
    }
    const limited = await handleExample(request({ component: 'Silk', props: {} }, headers), { OPENAI_API_KEY: 'test' });
    assert.equal(limited.status, 429);
  } finally {
    globalThis.fetch = original;
  }
});
