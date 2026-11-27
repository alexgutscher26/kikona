import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMBED_MESSAGE_TYPE,
  buildEmbedPath,
  buildEmbedSnippet,
  getEmbedQueryProps,
  isEmbedMessage,
  normalizeEmbedProps
} from './embed.js';

test('embed query keeps only changed, serializable props', () => {
  const props = { text: 'Hi', speed: 2, loop: true, list: ['a', 'b'], style: { color: 'red' }, fn: () => {} };
  const defaults = { text: 'Hello', speed: 2, loop: false, list: [], style: {}, fn: null };
  assert.deepEqual(getEmbedQueryProps(props, defaults, ['ignored']), {
    text: 'Hi',
    loop: 'true',
    list: 'a,b'
  });
});

test('buildEmbedPath strips an existing embed prefix and encodes the query', () => {
  assert.equal(
    buildEmbedPath('/embed/text-animations/split-text', { text: 'Hello world' }, { text: '' }),
    '/embed/text-animations/split-text?text=Hello+world'
  );
  assert.equal(buildEmbedPath('/backgrounds/silk', {}, {}), '/embed/backgrounds/silk');
});

test('normalizeEmbedProps coerces known default types and drops unknown keys', () => {
  const result = normalizeEmbedProps(
    { speed: '4', loop: 'false', text: 42, unknown: 'ignored', style: { color: 'red' } },
    { speed: 1, loop: true, text: '', style: {} }
  );
  assert.deepEqual(result, { speed: 4, loop: false, text: '42' });
  assert.deepEqual(normalizeEmbedProps(null, {}), {});
  assert.deepEqual(normalizeEmbedProps([], {}), {});
  const unsafe = JSON.parse('{"__proto__":{"polluted":true},"constructor":"x"}');
  const unsafeDefaults = JSON.parse('{"__proto__":{},"constructor":""}');
  assert.deepEqual(normalizeEmbedProps(unsafe, unsafeDefaults), {});
});

test('postMessage payloads are recognized by type', () => {
  assert.equal(isEmbedMessage({ type: EMBED_MESSAGE_TYPE, props: {} }), true);
  assert.equal(isEmbedMessage({ type: 'other', props: {} }), false);
  assert.equal(isEmbedMessage(null), false);
});

test('embed snippets include the iframe and the prop-control call', () => {
  const snippet = buildEmbedSnippet({
    url: 'https://kinora.dev/embed/backgrounds/silk?speed=4',
    origin: 'https://kinora.dev',
    componentName: 'Silk'
  });
  assert.match(snippet, /<iframe/);
  assert.match(snippet, /src="https:\/\/kinora\.dev\/embed\/backgrounds\/silk\?speed=4"/);
  assert.match(snippet, /kinora:set-props/);
  assert.match(snippet, /'https:\/\/kinora\.dev'/);
  assert.doesNotMatch(snippet, /<script>.*<script>/);
});
