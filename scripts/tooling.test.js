import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import process from 'node:process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

/**
 * Both maintenance scripts are run by hand at exactly the moments when a mistake is expensive, so
 * they are exercised against throwaway repositories: audit exit codes, the allowlist, the inverse
 * "referenced but missing" failure, and removeComponent's dry-run-then-apply contract.
 */
const SCRIPTS = path.resolve(fileURLToPath(new URL('..', import.meta.url)), 'scripts');

const tempRepo = t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rb-fixture-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

const write = (root, relative, content = '') => {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

const touch = (root, relative) => write(root, relative, 'x');

const run = (script, cwd, args = []) => {
  const result = spawnSync(process.execPath, [path.join(SCRIPTS, script), ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, stdout: `${result.stdout}${result.stderr}` };
};

const assetFixture = t => {
  const root = tempRepo(t);
  // readCorpus always reads these three files.
  write(root, 'index.html', '<html></html>');
  write(root, 'README.md', '# fixture');
  write(root, 'package.json', '{}');
  write(
    root,
    'src/constants/Information.js',
    `export const componentMetadata = {
  'Backgrounds/Demo': {
    videoUrl: '/assets/video/demo.webm',
    docsUrl: 'https://kinora.dev/backgrounds/demo'
  }
};
`
  );
  write(root, 'src/hero.js', "const poster = '/assets/images/used.png';");
  for (const file of ['demo.webm', 'demo-light.webm', 'demo.webp', 'demo-light.webp'])
    touch(root, `public/assets/video/${file}`);
  touch(root, 'public/assets/images/used.png');
  touch(root, 'public/og/backgrounds/demo.jpg');
  return root;
};

test('auditAssets fails on an unreferenced asset and passes once it is referenced', t => {
  const root = assetFixture(t);
  touch(root, 'public/assets/images/ghost.png');

  const failing = run('auditAssets.js', root);
  assert.equal(failing.status, 1, failing.stdout);
  assert.match(failing.stdout, /1 unreferenced/);
  assert.match(failing.stdout, /public\/assets\/images/);

  write(root, 'src/hero.js', "const poster = '/assets/images/used.png';\nconst other = '/assets/images/ghost.png';");
  const passing = run('auditAssets.js', root);
  assert.equal(passing.status, 0, passing.stdout);
  assert.match(passing.stdout, /Asset references are clean/);
});

test('auditAssets allowlists the studio folder instead of failing on it', t => {
  const root = assetFixture(t);
  touch(root, 'public/assets/studio/thumb.webp');

  const result = run('auditAssets.js', root);
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /Allowlisted \(1 files/);
  assert.match(result.stdout, /public\/assets\/studio\//);
});

test('auditAssets does not require OG cards for hidden components', t => {
  const root = assetFixture(t);
  const file = path.join(root, 'src/constants/Information.js');
  const source = fs
    .readFileSync(file, 'utf8')
    .replace(
      /\n};\n$/,
      `,\n  'Backgrounds/Hidden': {\n    docsUrl: 'https://kinora.dev/backgrounds/hidden',\n    hidden: true\n  }\n};\n`
    );
  fs.writeFileSync(file, source);

  const result = run('auditAssets.js', root);
  assert.equal(result.status, 0, result.stdout);
  assert.doesNotMatch(result.stdout, /Referenced but missing/);
});

test('auditAssets also fails on a referenced asset that is missing', t => {
  const root = assetFixture(t);
  fs.rmSync(path.join(root, 'public/og/backgrounds/demo.jpg'));

  const result = run('auditAssets.js', root);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stdout, /Referenced but missing/);
  assert.match(result.stdout, /\/og\/backgrounds\/demo\.jpg/);
});

const componentFixture = t => {
  const root = tempRepo(t);
  write(
    root,
    'src/constants/Information.js',
    `export const componentMetadata = {
  'Backgrounds/Demo': {
    videoUrl: '/assets/video/demo.webm',
    description: 'Fixture component.',
    category: 'Backgrounds',
    name: 'Demo',
    docsUrl: 'https://kinora.dev/backgrounds/demo',
    tags: [],
    added: '2025-01-01'
  },
  'Backgrounds/Other': {
    videoUrl: '/assets/video/other.webm',
    description: 'Keep me.',
    category: 'Backgrounds',
    name: 'Other',
    docsUrl: 'https://kinora.dev/backgrounds/other',
    tags: [],
    added: '2025-01-02'
  }
};
`
  );
  write(
    root,
    'src/constants/Categories.js',
    `export const CATEGORIES = [{ name: 'Backgrounds', subcategories: ['Demo', 'Other'] }];\n`
  );
  write(
    root,
    'src/constants/Components.js',
    `const backgrounds = {\n  demo: () => import('../demo/Backgrounds/DemoDemo'),\n  other: () => import('../demo/Backgrounds/OtherDemo')\n};\n\nexport const componentMap = { ...backgrounds };\n`
  );
  write(
    root,
    'src/constants/backgroundThemeProps.js',
    `export const BACKGROUND_LIGHT_PROPS = {\n  demo: { lightMode: true },\n  other: { lightMode: true }\n};\n`
  );
  for (const variant of ['content', 'tailwind', 'ts-default', 'ts-tailwind'])
    write(root, `src/${variant}/Backgrounds/Demo/Demo.jsx`, 'export default () => null;');
  write(root, 'src/demo/Backgrounds/DemoDemo.jsx', 'export default () => null;');
  write(root, 'src/demo/Backgrounds/presets/Demo.js', 'export const DEFAULT_PROPS = {};');
  write(
    root,
    'src/constants/code/Backgrounds/demoCode.js',
    "export const demoCode = 'content/Backgrounds/Demo/Demo.jsx';"
  );
  for (const variant of ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW']) write(root, `public/r/Demo-${variant}.json`, '{}');
  for (const file of ['demo.webm', 'demo-light.webm', 'demo.webp', 'demo-light.webp'])
    touch(root, `public/assets/video/${file}`);
  touch(root, 'public/assets/studio/demo-dark.webp');
  touch(root, 'public/assets/studio/demo-light.webp');
  touch(root, 'public/og/backgrounds/demo.jpg');
  return root;
};

test('removeComponent dry run reports every target and changes nothing', t => {
  const root = componentFixture(t);

  const result = run('removeComponent.js', root, ['Backgrounds/Demo', '--slug', 'demo', '--root', root]);
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /Would remove Backgrounds\/Demo/);
  assert.match(result.stdout, /delete src\/content\/Backgrounds\/Demo/);
  assert.match(result.stdout, /delete public\/r\/Demo-JS-CSS\.json/);
  assert.match(result.stdout, /Dry run/);

  assert.ok(fs.existsSync(path.join(root, 'src/content/Backgrounds/Demo')), 'dry run deleted sources');
  assert.ok(fs.existsSync(path.join(root, 'public/r/Demo-JS-CSS.json')), 'dry run deleted registry item');
  assert.match(fs.readFileSync(path.join(root, 'src/constants/Categories.js'), 'utf8'), /'Demo'/);
});

test('removeComponent --apply removes files and every wiring entry', t => {
  const root = componentFixture(t);

  const result = run('removeComponent.js', root, ['Backgrounds/Demo', '--slug', 'demo', '--apply', '--root', root]);
  assert.equal(result.status, 0, result.stdout);

  for (const relative of [
    'src/content/Backgrounds/Demo',
    'src/tailwind/Backgrounds/Demo',
    'src/demo/Backgrounds/DemoDemo.jsx',
    'src/demo/Backgrounds/presets/Demo.js',
    'src/constants/code/Backgrounds/demoCode.js',
    'public/r/Demo-JS-CSS.json',
    'public/r/Demo-TS-TW.json',
    'public/assets/video/demo.webm',
    'public/assets/studio/demo-dark.webp',
    'public/og/backgrounds/demo.jpg'
  ]) {
    assert.ok(!fs.existsSync(path.join(root, relative)), `${relative} still exists`);
  }

  const information = fs.readFileSync(path.join(root, 'src/constants/Information.js'), 'utf8');
  assert.doesNotMatch(information, /Backgrounds\/Demo'/, 'metadata entry survived');
  assert.match(information, /Backgrounds\/Other/);

  const categories = fs.readFileSync(path.join(root, 'src/constants/Categories.js'), 'utf8');
  assert.doesNotMatch(categories, /'Demo'/, 'category list entry survived');
  assert.match(categories, /'Other'/);

  assert.doesNotMatch(fs.readFileSync(path.join(root, 'src/constants/Components.js'), 'utf8'), /demo:/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'src/constants/backgroundThemeProps.js'), 'utf8'), /demo:/);
});
