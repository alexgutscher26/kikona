import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCliCommands } from './cli.js';
import { generateDependencyCommands, getTypeDependencies, parseDependencies } from './dependencies.js';

test('dependency parsing drops None and de-duplicates package names', () => {
  assert.deepEqual(parseDependencies('gsap  gsap None'), ['gsap']);
  assert.deepEqual(parseDependencies(['three', '', 'none', '@gsap/react']), ['three', '@gsap/react']);
  assert.deepEqual(parseDependencies(''), []);
});

test('install commands are generated per package manager and omit None', () => {
  assert.equal(generateDependencyCommands('None'), null);
  assert.deepEqual(generateDependencyCommands('gsap'), {
    pnpm: 'pnpm add gsap',
    npm: 'npm install gsap',
    yarn: 'yarn add gsap',
    bun: 'bun add gsap'
  });
});

test('TypeScript adds matching type packages', () => {
  assert.deepEqual(getTypeDependencies(['three', '@react-three/fiber']), ['@types/three']);
  assert.equal(
    generateDependencyCommands('matter-js', 'TS').npm,
    'npm install matter-js && npm install -D @types/matter-js'
  );
});

test('CLI commands expose a manual fallback only when dependencies exist', () => {
  const commands = generateCliCommands('JS', 'CSS', 'text-animations', 'split-text', 'gsap');
  assert.equal(commands.manual.npm, 'npm install gsap');
  assert.match(commands.shadcn.npx, /shadcn@latest add @kinora\/SplitText-JS-CSS/);
  assert.match(commands.jsrepo.pnpm, /jsrepo@latest add https:\/\/kinora\.dev\/r\/SplitText-JS-CSS/);
  assert.equal(generateCliCommands('JS', 'CSS', 'text-animations', 'split-text', 'None').manual, null);
});
