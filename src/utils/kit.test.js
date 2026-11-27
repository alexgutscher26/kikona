import assert from 'node:assert/strict';
import test from 'node:test';

import { buildKit } from './kit.js';

const DATA = {
  ModelViewer: {
    'JS-CSS': ['three@^0.180.0'],
    'JS-TW': ['three@^0.180.0'],
    'TS-CSS': ['three@^0.180.0', '@types/three@^0.180.0'],
    'TS-TW': ['three@^0.180.0', '@types/three@^0.180.0']
  },
  Silk: { 'JS-CSS': [], 'JS-TW': [], 'TS-CSS': [], 'TS-TW': [] }
};

test('collects dependencies for the selected variant only', () => {
  const js = buildKit(['ModelViewer'], 'JS-CSS', DATA);
  assert.deepEqual(js.dependencies, { three: '^0.180.0' });

  const ts = buildKit(['ModelViewer'], 'TS-TW', DATA);
  assert.deepEqual(ts.dependencies, { '@types/three': '^0.180.0', three: '^0.180.0' });
});

test('merges components without duplicating packages', () => {
  const kit = buildKit(['ModelViewer', 'Silk'], 'TS-TW', DATA);
  assert.equal(
    kit.packageJson,
    '{\n  "dependencies": {\n    "@types/three": "^0.180.0",\n    "three": "^0.180.0"\n  }\n}'
  );
  assert.equal(kit.installCommand, 'npm install @types/three@^0.180.0 three@^0.180.0');
  assert.equal(kit.addCommand, 'npx shadcn@latest add @kinora/ModelViewer-TS-TW @kinora/Silk-TS-TW');
});

test('handles components with no extra packages', () => {
  const kit = buildKit(['Silk'], 'TS-TW', DATA);
  assert.deepEqual(kit.dependencies, {});
  assert.equal(kit.installCommand, '');
  assert.match(kit.addCommand, /@kinora\/Silk-TS-TW$/);
});
