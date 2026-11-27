import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

/**
 * Contract for `npm run registry:build`. The aggregate `registry.json` only lists names and paths;
 * the payload `shadcn add` downloads lives in `public/r/<Name>-<Variant>.json`, so the shape, file
 * targets, stylesheet wiring and declared dependencies are checked there.
 */
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/r/registry.json'), 'utf8'));
const readItem = name => JSON.parse(fs.readFileSync(path.join(ROOT, `public/r/${name}.json`), 'utf8'));

const IMPORT = [
  /^\s*import\s+['"]([^'"]+)['"]/gm,
  /\bfrom\s+['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g
];
const SPECIFIER = /^[@a-zA-Z][\w./@-]*$/;
const IGNORED = new Set(['react', 'react-dom', 'react/jsx-runtime']);

const packageOf = specifier =>
  specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];

const importsOf = content =>
  IMPORT.flatMap(pattern => [...content.matchAll(pattern)].map(match => match[1])).filter(specifier =>
    SPECIFIER.test(specifier)
  );
const componentFile = item => item.files.find(file => file.type === 'registry:component');

test('every index entry resolves to its own item file', () => {
  assert.ok(INDEX.items.length > 0);
  for (const entry of INDEX.items) {
    assert.equal(entry.type, 'registry:component', `${entry.name}: type`);
    assert.ok(Array.isArray(entry.dependencies), `${entry.name}: dependencies array`);
    assert.ok(Array.isArray(entry.registryDependencies), `${entry.name}: registryDependencies array`);
    assert.ok(Array.isArray(entry.files) && entry.files.length > 0, `${entry.name}: files`);
    for (const file of entry.files) assert.ok(file.path, `${entry.name}: file path`);

    const item = readItem(entry.name);
    assert.equal(item.name, entry.name, `${entry.name}: item file name`);
    assert.deepEqual(
      item.files.map(file => file.path),
      entry.files.map(file => file.path),
      `${entry.name}: index and item file disagree`
    );
  }
});

test('every item ships complete, non-empty files with a default export', () => {
  for (const entry of INDEX.items) {
    const item = readItem(entry.name);
    const component = componentFile(item);
    assert.ok(component, `${entry.name}: no component file`);

    for (const file of item.files) {
      assert.match(file.path, /\.(jsx|tsx|css)$/, `${entry.name}: unexpected file ${file.path}`);
      assert.ok(
        typeof file.content === 'string' && file.content.trim().length > 0,
        `${entry.name}: ${file.path} is empty`
      );
    }

    assert.match(component.content, /export default/, `${entry.name}: must export a component`);
    assert.equal(
      path.extname(component.path),
      entry.name.includes('-TS-') ? '.tsx' : '.jsx',
      `${entry.name}: component extension`
    );
  }
});

test('a shipped stylesheet is imported by the component, and only then', () => {
  for (const entry of INDEX.items) {
    const item = readItem(entry.name);
    const stylesheet = item.files.find(file => file.path.endsWith('.css'));
    const component = componentFile(item);
    const importsStylesheet = /import\s+['"]\.\/[^'"]+\.css['"]/.test(component.content);

    if (stylesheet) {
      const name = path.basename(stylesheet.path);
      assert.ok(component.content.includes(`./${name}`), `${entry.name}: ships ${name} but never imports it`);
    } else {
      assert.ok(!importsStylesheet, `${entry.name}: imports a stylesheet that is not shipped`);
    }
  }
});

test('every third-party import is declared in dependencies', () => {
  const undeclared = [];
  for (const entry of INDEX.items) {
    const item = readItem(entry.name);
    for (const file of item.files.filter(entryFile => entryFile.type === 'registry:component')) {
      for (const specifier of importsOf(file.content)) {
        if (specifier.startsWith('.') || specifier.startsWith('@/')) continue;
        const name = packageOf(specifier);
        if (IGNORED.has(name)) continue;
        const declared = item.dependencies.some(dependency => dependency === name || dependency.startsWith(`${name}@`));
        if (!declared) {
          undeclared.push(
            `${entry.name}: ${file.path} imports ${specifier}, dependencies = ${JSON.stringify(item.dependencies)}`
          );
        }
      }
    }
  }
  assert.deepEqual(undeclared, []);
});

test('item names and file targets are unique', () => {
  const names = INDEX.items.map(item => item.name);
  assert.equal(new Set(names).size, names.length, 'duplicate registry item names');
  for (const entry of INDEX.items) {
    const targets = readItem(entry.name)
      .files.map(file => file.target)
      .filter(Boolean);
    assert.equal(new Set(targets).size, targets.length, `${entry.name}: duplicate file targets`);
  }
});
