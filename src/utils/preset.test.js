import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPresetUrl,
  clearStoredProps,
  decodePreset,
  encodePreset,
  isHexColor,
  normalizePresetProps,
  randomPropValue,
  randomizeProps,
  readPresetFromSearch,
  readStoredProps,
  serializePresetProps,
  storageKeyFor,
  writeStoredProps
} from './preset.js';

test('only changed, serializable props are shared', () => {
  const props = { text: 'Hi', speed: 2, loop: true, list: ['a', 'b'], style: { color: 'red' }, fn: () => {} };
  const defaults = { text: 'Hello', speed: 2, loop: false, list: [], style: {}, fn: null };

  assert.deepEqual(serializePresetProps(props, defaults), { text: 'Hi', loop: true, list: ['a', 'b'] });
});

test('presets round-trip through base64url, including unicode', () => {
  const props = { text: 'héllo ✓', speed: 4, loop: false };
  const encoded = encodePreset(props);

  assert.match(encoded, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodePreset(encoded), props);
  assert.equal(decodePreset('not-base64-json'), null);
  assert.equal(decodePreset(''), null);
});

test('decoding validates keys and types against the demo defaults', () => {
  const encoded = encodePreset({ speed: '7', loop: 'true', unknown: 1, text: 42 });
  const defaults = { speed: 1, loop: false, text: '' };

  assert.deepEqual(readPresetFromSearch(`?preset=${encoded}`, defaults), {
    speed: 7,
    loop: true,
    text: '42'
  });
  assert.equal(readPresetFromSearch('', defaults), null);
  assert.equal(readPresetFromSearch('?preset=garbage', defaults), null);
  assert.deepEqual(normalizePresetProps(null, defaults), {});
});

test('a preset URL folds per-prop params into one parameter', () => {
  const url = buildPresetUrl({
    origin: 'https://kinora.dev',
    pathname: '/backgrounds/silk',
    search: '?speed=4&ref=abc',
    props: { speed: 6, color: '#ffffff' },
    defaultProps: { speed: 1, color: '#000000' }
  });

  const parsed = new URL(url);
  assert.equal(parsed.origin, 'https://kinora.dev');
  assert.equal(parsed.pathname, '/backgrounds/silk');
  assert.equal(parsed.searchParams.get('ref'), 'abc');
  assert.equal(parsed.searchParams.has('speed'), false);
  assert.ok(parsed.searchParams.get('preset'));

  assert.deepEqual(readPresetFromSearch(parsed.search, { speed: 1, color: '#000000' }), {
    speed: 6,
    color: '#ffffff'
  });
});

test('an unchanged configuration produces a clean link', () => {
  assert.equal(
    buildPresetUrl({
      origin: 'https://kinora.dev',
      pathname: '/micro/wake-slider',
      search: '?preset=old&speed=1',
      props: { speed: 1 },
      defaultProps: { speed: 1 }
    }),
    'https://kinora.dev/micro/wake-slider'
  );
});

test('remembered props are stored per path and cleared on reset', () => {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: key => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, value),
      removeItem: key => store.delete(key)
    }
  };

  try {
    const defaults = { speed: 1, text: 'Hello' };

    assert.equal(writeStoredProps('/micro/wake-slider', { speed: 3, text: 'Hello' }, defaults), true);
    assert.equal(store.has(storageKeyFor('/micro/wake-slider')), true);
    assert.deepEqual(readStoredProps('/micro/wake-slider', defaults), { speed: 3 });
    assert.equal(readStoredProps('/other', defaults), null);

    clearStoredProps('/micro/wake-slider');
    assert.equal(readStoredProps('/micro/wake-slider', defaults), null);

    writeStoredProps('/micro/wake-slider', { speed: 1, text: 'Hello' }, defaults);
    assert.equal(store.has(storageKeyFor('/micro/wake-slider')), false);
  } finally {
    delete globalThis.window;
  }
});

test('storage failures never throw', () => {
  globalThis.window = {
    localStorage: {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      }
    }
  };

  try {
    assert.equal(readStoredProps('/x', { speed: 1 }), null);
    assert.equal(writeStoredProps('/x', { speed: 2 }, { speed: 1 }), false);
    assert.equal(clearStoredProps('/x'), false);
  } finally {
    delete globalThis.window;
  }
});

test('random values stay within safe types', () => {
  for (let index = 0; index < 20; index += 1) {
    const number = randomPropValue(10);
    assert.equal(typeof number, 'number');
    assert.ok(number >= 0 && number <= 18);

    const integer = randomPropValue(32);
    assert.ok(Number.isInteger(integer));
    assert.ok(integer >= 12 && integer <= 58);

    assert.equal(typeof randomPropValue(true), 'boolean');
    assert.ok(
      ['#a855f7', '#22d3ee', '#f472b6', '#f59e0b', '#34d399', '#60a5fa', '#fb7185', '#c084fc'].includes(
        randomPropValue('#ffffff')
      )
    );
    assert.equal(randomPropValue('label'), undefined);
    assert.equal(randomPropValue(['a']), undefined);
  }

  assert.equal(isHexColor('#fff'), true);
  assert.equal(isHexColor('fff'), false);
});

test('randomizeProps only returns supported, changed values', () => {
  const defaults = { speed: 2, loop: false, label: 'Hello', list: ['a'], color: '#111111' };
  const updates = randomizeProps({ speed: 2, loop: false, label: 'Hello', list: ['a'], color: '#111111' }, defaults);

  assert.equal(Object.hasOwn(updates, 'label'), false);
  assert.equal(Object.hasOwn(updates, 'list'), false);
  assert.equal(typeof updates.speed, 'number');
  assert.equal(typeof updates.loop, 'boolean');
});
