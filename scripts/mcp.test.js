import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import worker from '../worker/index.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const catalogue = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'mcp', 'catalogue.json'), 'utf8'));

const env = {
  ASSETS: {
    fetch: async request =>
      new URL(request.url).pathname === '/mcp/catalogue.json'
        ? Response.json(catalogue)
        : new Response('static asset', { status: 200 })
  }
};

const request = body =>
  worker.fetch(
    new Request('https://kinora.dev/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    }),
    env
  );

const call = async (name, args) => {
  const response = await request({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name, arguments: args } });
  const body = await response.json();
  return { response, body, result: body.result };
};

test('initialize advertises tools and a protocol version', async () => {
  const response = await request({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.result.protocolVersion, '2025-06-18');
  assert.equal(body.result.serverInfo.name, 'kinora');
  assert.deepEqual(body.result.capabilities, { tools: { listChanged: false } });
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});

test('tools/list exposes exactly the catalogue tools', async () => {
  const response = await request({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const { result } = await response.json();
  assert.deepEqual(
    result.tools.map(tool => tool.name),
    ['search_components', 'get_component', 'get_install_command']
  );
  const search = result.tools.find(tool => tool.name === 'search_components');
  assert.deepEqual(search.inputSchema.required, ['query']);
  assert.ok(search.description.includes('backgrounds'));
});

test('natural-language search respects the category and tags', async () => {
  const { result } = await call('search_components', { query: 'find me a dark glowing background', limit: 10 });
  assert.equal(result.isError, false);
  assert.ok(result.structuredContent.results.length >= 3);
  assert.ok(result.structuredContent.results.every(match => match.category === 'Backgrounds'));
  assert.ok(result.structuredContent.results[0].install.includes('npx shadcn@latest add @kinora/'));
});

test('search filters an explicit category', async () => {
  const { result } = await call('search_components', { query: 'glitch', category: 'Text Animations' });
  assert.equal(result.isError, false);
  assert.ok(result.structuredContent.results.length >= 1);
  assert.ok(result.structuredContent.results.every(match => match.category === 'Text Animations'));
});

test('get_component returns the documented prop schema and every variant', async () => {
  const { result } = await call('get_component', { name: 'silk' });
  assert.equal(result.isError, false);
  const component = result.structuredContent;
  assert.equal(component.name, 'Silk');
  assert.deepEqual(Object.keys(component.variants), ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW']);
  const sheen = component.props.find(prop => prop.name === 'sheen');
  assert.equal(sheen.type, 'number');
  assert.ok(sheen.description.length > 0);
  assert.ok(component.variants['TS-TW'].shadcn.includes('Silk-TS-TW'));
});

test('get_install_command validates variant and CLI', async () => {
  const { result } = await call('get_install_command', { name: 'SplitText', variant: 'TS-CSS', cli: 'jsrepo' });
  assert.equal(result.isError, false);
  assert.equal(result.structuredContent.command, 'npx jsrepo@latest add https://kinora.dev/r/SplitText-TS-CSS');

  const invalid = await call('get_install_command', { name: 'SplitText', variant: 'TS' });
  assert.equal(invalid.body.error.code, -32602);
});

test('unknown components and tools report errors', async () => {
  const missing = await call('get_component', { name: 'NotAComponent' });
  assert.equal(missing.result.isError, true);
  assert.match(missing.result.content[0].text, /No Kinora component/);

  const unknown = await request({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'nope' } });
  const body = await unknown.json();
  assert.equal(body.error.code, -32602);
  assert.match(body.error.message, /Unknown tool/);
});

test('the endpoint is stateless HTTP: 202 for notifications, 405 for GET, CORS preflight', async () => {
  const notification = await request({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(notification.status, 202);

  const get = await worker.fetch(new Request('https://kinora.dev/mcp'), env);
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('allow'), 'POST, OPTIONS');

  const preflight = await worker.fetch(new Request('https://kinora.dev/mcp', { method: 'OPTIONS' }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-methods'), 'POST, GET, OPTIONS');
});

test('malformed JSON is a parse error', async () => {
  const response = await worker.fetch(
    new Request('https://kinora.dev/mcp', { method: 'POST', body: '{not json' }),
    env
  );
  const body = await response.json();
  assert.equal(body.error.code, -32700);
});
