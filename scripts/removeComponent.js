#!/usr/bin/env node
/**
 * Removes a component from every corner of the repo: the four variants, the demo, its presets, the
 * code-snippet module, the Information metadata block, the Categories entry, the Components loader,
 * background theme props, the preview choreography, studio thumbs, video/studio media, registry
 * JSONs and the OG card.
 *
 * Usage:
 *   node scripts/removeComponent.js <Category>/<Name> [--slug slug] [--name "Display Name"] [--apply] [--root dir]
 *
 * Examples:
 *   node scripts/removeComponent.js Backgrounds/Beams --slug beams             # dry run
 *   node scripts/removeComponent.js Backgrounds/Beams --slug beams --apply     # perform
 *
 * The default is a dry run: nothing is touched until `--apply` is passed. After an apply, regenerate
 * the outputs with:
 *   npm run registry:build && npm run llms:text && npm run sitemap && npm run rss && npm run og:routes
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const VARIANTS = ['content', 'tailwind', 'ts-default', 'ts-tailwind'];

const argv = process.argv.slice(2);
const apply = argv.includes('--apply');
const valueOf = flag => {
  const inline = argv.find(arg => arg.startsWith(`${flag}=`));
  if (inline) return inline.slice(flag.length + 1);
  const index = argv.indexOf(flag);
  return index >= 0 ? argv[index + 1] : null;
};

// --root lets the tooling tests run against a throwaway fixture instead of this checkout.
const ROOT = valueOf('--root')
  ? path.resolve(valueOf('--root'))
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const key = argv.find((arg, index) => !arg.startsWith('--') && argv[index - 1] !== '--root' && arg.includes('/'));
if (!key) {
  console.error(
    'Usage: node scripts/removeComponent.js <Category>/<Name> [--slug slug] [--name "Display Name"] [--apply] [--root dir]'
  );
  process.exit(1);
}

const [category, name] = key.split('/');
const absolute = relative => path.join(ROOT, relative);
const exists = relative => fs.existsSync(absolute(relative));
const read = relative => fs.readFileSync(absolute(relative), 'utf8');
const write = (relative, contents) => fs.writeFileSync(absolute(relative), contents);

const displayName = valueOf('--name') ?? name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');

/**
 * Removes a top-level object entry such as `'Backgrounds/Beams': { ... },` by matching braces.
 * Descriptions and notes in Information.js contain no braces, so a depth count is reliable here.
 */
const removeObjectEntry = (source, entryKey) => {
  const start = source.indexOf(`  '${entryKey}': {`);
  if (start < 0) return null;
  let index = source.indexOf('{', start);
  let depth = 0;
  for (; index < source.length; index += 1) {
    const char = source[index];
    if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) break;
    }
  }
  let end = index + 1;
  if (source[end] === ',') end += 1;
  if (source[end] === '\n') end += 1;
  return source.slice(0, start) + source.slice(end);
};

const changes = [];
const warnings = [];

const planDelete = relative => {
  if (exists(relative)) changes.push({ kind: 'delete', target: relative });
};

const planEdit = (relative, next, note) => {
  if (next === null) return warnings.push(`could not build an edit for ${relative}: ${note}`);
  const current = read(relative);
  if (current === next) return;
  changes.push({ kind: 'edit', target: relative, next, note });
};

const slug = valueOf('--slug');
if (!slug) {
  console.error('Missing --slug (the URL slug used by scripts/previews, media files and registry names).');
  process.exit(1);
}

// 1. Sources, demo, presets and snippet module
for (const variant of VARIANTS) planDelete(`src/${variant}/${category}/${name}`);
planDelete(`src/demo/${category}/${name}Demo.jsx`);
planDelete(`src/demo/${category}/presets/${name}.js`);

const codeDir = `src/constants/code/${category}`;
if (exists(codeDir)) {
  for (const entry of fs.readdirSync(absolute(codeDir))) {
    const relative = `${codeDir}/${entry}`;
    if (entry.endsWith('.js') && read(relative).includes(`content/${category}/${name}/`)) planDelete(relative);
  }
}

// 2. Registry, media, OG card
for (const variant of ['TS-TW', 'TS-CSS', 'JS-TW', 'JS-CSS']) planDelete(`public/r/${name}-${variant}.json`);
for (const suffix of ['', '-light']) {
  for (const ext of ['.mp4', '.webm', '.webp']) planDelete(`public/assets/video/${slug}${suffix}${ext}`);
  planDelete(`public/assets/video/${slug}${suffix}-480.webp`);
  planDelete(`public/assets/video/${slug}${suffix}.avif`);
  planDelete(`public/assets/video/${slug}${suffix}-480.avif`);
}
planDelete(`public/assets/studio/${slug}-dark.webp`);
planDelete(`public/assets/studio/${slug}-light.webp`);

const infoSource = read('src/constants/Information.js');
const block = infoSource.indexOf(`  '${key}': {`);
if (block < 0) warnings.push(`${key} is not in src/constants/Information.js`);
else {
  const docsUrl = /docsUrl: '([^']+)'/.exec(infoSource.slice(block, block + 600));
  if (docsUrl) planDelete(`public/og${new URL(docsUrl[1]).pathname}.jpg`);
}

// 3. Metadata, categories, loader, theme props
const withoutEntry = removeObjectEntry(infoSource, key);
planEdit(
  'src/constants/Information.js',
  withoutEntry,
  withoutEntry === null ? `no '${key}' metadata block found` : `'${key}' metadata block`
);

const categoriesSource = read('src/constants/Categories.js');
const categoriesLines = categoriesSource.split('\n');
const inlineIndex = categoriesLines.findIndex(line => line.includes(`'${displayName}', `));
if (inlineIndex >= 0) {
  categoriesLines[inlineIndex] = categoriesLines[inlineIndex].replace(`'${displayName}', `, '');
  planEdit('src/constants/Categories.js', categoriesLines.join('\n'), `inline entry '${displayName}'`);
} else {
  const lineIndex = categoriesLines.findIndex(line => line.trim() === `'${displayName}',`);
  if (lineIndex >= 0) {
    categoriesLines.splice(lineIndex, 1);
    planEdit('src/constants/Categories.js', categoriesLines.join('\n'), `list entry '${displayName}'`);
  } else {
    warnings.push(`'${displayName}' not found in src/constants/Categories.js (pass --name to override)`);
  }
}

const componentsSource = read('src/constants/Components.js');
const loaderLines = componentsSource.split('\n');
const loaderIndex = loaderLines.findIndex(line => line.includes(`demo/${category}/${name}Demo`));
if (loaderIndex >= 0) {
  loaderLines.splice(loaderIndex, 1);
  planEdit('src/constants/Components.js', loaderLines.join('\n'), `loader for ${name}`);
} else {
  warnings.push(`no Components.js loader for demo/${category}/${name}Demo`);
}

const themeSource = read('src/constants/backgroundThemeProps.js');
if (themeSource.includes(`  ${slug}: `) || themeSource.includes(`  '${slug}': `)) {
  const start =
    themeSource.indexOf(`\n  ${slug}: `) >= 0
      ? themeSource.indexOf(`\n  ${slug}: `) + 1
      : themeSource.indexOf(`\n  '${slug}': `) + 1;
  let end = themeSource.indexOf('\n', start);
  // Multi-line entries close with `  },` at two-space indentation.
  if (themeSource.slice(start, end).trimEnd().endsWith('{')) {
    const close = themeSource.indexOf('\n  },\n', start);
    end = close < 0 ? end : close + '\n  },\n'.length;
  } else {
    end += 1;
  }
  planEdit(
    'src/constants/backgroundThemeProps.js',
    themeSource.slice(0, start) + themeSource.slice(end),
    `'${slug}' theme props`
  );
}

// 4. Preview choreography + studio thumbs (JSON, so edit structurally)
const choreographyPath = 'scripts/previews/choreography.json';
if (exists(choreographyPath)) {
  const entries = JSON.parse(read(choreographyPath));
  const next = entries.filter(entry => entry.slug !== slug);
  if (next.length !== entries.length)
    planEdit(choreographyPath, JSON.stringify(next, null, 2) + '\n', `choreography ${entries.length} → ${next.length}`);
}

const thumbsPath = 'public/assets/studio/thumbs.json';
if (exists(thumbsPath)) {
  const thumbs = JSON.parse(read(thumbsPath));
  if (slug in thumbs) {
    delete thumbs[slug];
    planEdit(thumbsPath, JSON.stringify(thumbs, null, 2) + '\n', `thumbs key '${slug}'`);
  }
}

// 5. Anything still pointing at the component needs a human
const referenced = [];
for (const dir of ['src', 'scripts']) {
  for (const file of walkDir(dir)) {
    if (!/\.(js|jsx|ts|tsx|json)$/.test(file)) continue;
    if (file.startsWith(`src/content/${category}/${name}`) || file.startsWith(`src/tailwind/${category}/${name}`))
      continue;
    if (file.startsWith(`src/ts-default/${category}/${name}`) || file.startsWith(`src/ts-tailwind/${category}/${name}`))
      continue;
    if (read(file).includes(name)) referenced.push(file);
  }
}
if (referenced.length) {
  warnings.push(`still mention ${name} (review manually):\n    ${referenced.join('\n    ')}`);
}

function walkDir(dir, out = []) {
  if (!exists(dir)) return out;
  for (const entry of fs.readdirSync(absolute(dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walkDir(relative, out);
    else out.push(relative);
  }
  return out;
}

// Report / apply
console.log(`${apply ? 'Removing' : 'Would remove'} ${key} (slug: ${slug}, display: ${displayName})\n`);
for (const change of changes) {
  console.log(
    `  ${change.kind === 'delete' ? 'delete' : 'edit  '} ${change.target}${change.note ? `  (${change.note})` : ''}`
  );
}
if (!changes.length) console.log('  nothing matched — check the key, slug and display name');
if (warnings.length) {
  console.log('\nWarnings:');
  warnings.forEach(warning => console.log(`  - ${warning}`));
}

if (!apply) {
  console.log('\nDry run. Re-run with --apply to perform these changes.');
  process.exit(0);
}

for (const change of changes) {
  if (change.kind === 'delete') fs.rmSync(absolute(change.target), { recursive: true, force: true });
  else write(change.target, change.next);
}

console.log(
  `\nDone. Now regenerate:\n  npm run registry:build && npm run llms:text && npm run sitemap && npm run rss && npm run og:routes`
);
