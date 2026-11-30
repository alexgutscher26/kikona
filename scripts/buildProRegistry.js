import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { isDryRun, writeGenerated } from './dryRun.js';

/**
 * Compiles the private Pro sources in `pro-src/` into the module the Worker bundles.
 *
 * Each folder under `pro-src/` is one item: an `item.json` with the metadata, plus the files to
 * ship. Nothing here is generated into `public/` or `dist/`: those are served as static assets to
 * anyone, so a Pro item written there would be readable without a licence. `worker/pro.js` is the
 * only reader, behind the key check.
 *
 * `pro-src/` is gitignored. Keep it, and the generated `pro-registry/index.js` it replaces, in a
 * private repository when the items are real.
 *
 *   npm run pro:build [-- --source <dir>] [--out <file>] [--dry-run]
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DEFAULT_SOURCE = path.join(ROOT, 'pro-src');
const DEFAULT_OUTPUT = path.join(ROOT, 'pro-registry/index.js');
const DEFAULT_FREE_REGISTRY = 'https://kinora.dev/r';
const ITEM_NAME = /^[a-z0-9][a-z0-9-]*$/;
const STYLESHEET = /\.css$/;

/**
 * @param {string[]} argv
 * @param {string} name
 * @returns {string | undefined}
 */
const argValue = (argv, name) => {
  const index = argv.indexOf(`--${name}`);
  return index === -1 ? undefined : argv[index + 1];
};

/**
 * Every file in an item folder, relative and `/`-separated, in a stable order.
 *
 * @param {string} dir
 * @param {string} [prefix]
 * @returns {string[]}
 */
const walk = (dir, prefix = '') => {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  return entries.flatMap(entry => {
    if (entry.name.startsWith('.')) return [];
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(path.join(dir, entry.name), relative) : [relative];
  });
};

/**
 * Turn `registryDependencies` shorthand into the references the shadcn CLI understands.
 *
 * - `Button-TS-TW` — a free item name, expanded to its absolute `/r/` URL.
 * - `pro:hero-01` — another Pro item, left as the `@kinora-pro` registry reference; the consumer's
 *   `components.json` resolves it, so the Pro URL never has to be hard-coded per item.
 * - anything already absolute is passed through.
 *
 * @param {string[]} [dependencies]
 * @param {string} [freeRegistry]
 * @returns {string[]}
 */
export const normalizeRegistryDependencies = (dependencies = [], freeRegistry = DEFAULT_FREE_REGISTRY) =>
  dependencies.map(dependency => {
    if (/^https?:\/\//.test(dependency)) return dependency;
    if (dependency.startsWith('pro:')) return `@kinora-pro/${dependency.slice(4)}`;
    return `${freeRegistry}/${dependency}.json`;
  });

/**
 * Refuse to write the compiled catalogue somewhere it would become public. `public/` and `dist/`
 * are deployed as assets, and anything under `src/` is bundled into the browser build.
 *
 * @param {string} outputPath
 * @returns {string} The path, when it is safe.
 */
export const assertNotPublicPath = outputPath => {
  const relative = path.relative(ROOT, outputPath);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return outputPath;

  const top = relative.split(path.sep)[0];
  if (top === 'public' || top === 'dist') {
    throw new Error(`refusing to write the Pro registry into ${top}/: that directory is served as public assets`);
  }
  if (top === 'src') {
    throw new Error('refusing to write the Pro registry into src/: the app bundle is public too');
  }
  return outputPath;
};

/**
 * @param {{ itemDir: string, name: string, freeRegistry: string }} input
 */
const buildItem = ({ itemDir, name, freeRegistry }) => {
  const metaPath = path.join(itemDir, 'item.json');
  if (!fs.existsSync(metaPath)) {
    throw new Error(`${name}: item.json is required next to the item's files`);
  }

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (typeof meta.title !== 'string' || !meta.title.trim()) throw new Error(`${name}: item.json needs a title`);
  if (typeof meta.description !== 'string' || !meta.description.trim()) {
    throw new Error(`${name}: item.json needs a description`);
  }

  const files = walk(itemDir)
    .filter(relative => relative !== 'item.json')
    .map(relative => ({
      path: relative,
      target: `@components/blocks/${name}/${relative}`,
      type: STYLESHEET.test(relative) ? 'registry:file' : 'registry:component',
      content: fs.readFileSync(path.join(itemDir, relative), 'utf8')
    }));

  if (!files.length) throw new Error(`${name}: no files to publish besides item.json`);

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    title: meta.title,
    description: meta.description,
    type: meta.type ?? 'registry:block',
    category: meta.category ?? 'Blocks',
    dependencies: Array.isArray(meta.dependencies) ? meta.dependencies : [],
    registryDependencies: normalizeRegistryDependencies(meta.registryDependencies, freeRegistry),
    files
  };
};

/**
 * @param {{ sourceDir?: string, freeRegistry?: string }} [options]
 * @returns {{ schemaVersion: number, items: any[] }}
 */
export const buildProCatalogue = ({ sourceDir = DEFAULT_SOURCE, freeRegistry = DEFAULT_FREE_REGISTRY } = {}) => {
  if (!fs.existsSync(sourceDir)) return { schemaVersion: 1, items: [] };

  const names = fs
    .readdirSync(sourceDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.') && !entry.name.startsWith('_'))
    .map(entry => entry.name)
    .sort();

  for (const name of names) {
    if (!ITEM_NAME.test(name)) {
      throw new Error(`${name}: item folder names are lowercase kebab-case (letters, digits and dashes)`);
    }
  }

  const items = names.map(name => buildItem({ itemDir: path.join(sourceDir, name), name, freeRegistry }));
  return { schemaVersion: 1, items };
};

/**
 * The generated module. Plain JavaScript rather than JSON so both the Worker bundle and Node's
 * test runner import it without import attributes.
 *
 * @param {{ schemaVersion: number, items: any[] }} catalogue
 * @returns {string}
 */
export const catalogueModule = catalogue =>
  '// Generated by `npm run pro:build` from `pro-src/` — do not edit by hand.\n' +
  '// Pro items live in the Worker bundle behind `worker/pro.js`; they are never public assets.\n' +
  `export const proCatalogue = ${JSON.stringify(catalogue, null, 2)};\n`;

const main = () => {
  const argv = process.argv.slice(2);
  const sourceDir = path.resolve(argValue(argv, 'source') ?? DEFAULT_SOURCE);
  const outputPath = path.resolve(argValue(argv, 'out') ?? DEFAULT_OUTPUT);

  assertNotPublicPath(outputPath);

  const catalogue = buildProCatalogue({ sourceDir });
  const contents = catalogueModule(catalogue);
  const relative = path.relative(process.cwd(), outputPath);

  if (fs.existsSync(outputPath) && fs.readFileSync(outputPath, 'utf8') === contents) {
    console.log(`[pro] ${catalogue.items.length} item(s) — ${relative} is up to date`);
    return;
  }

  writeGenerated(outputPath, contents, isDryRun());
  console.log(`[pro] ${catalogue.items.length} item(s) → ${relative}`);

  if (catalogue.items.length) {
    console.log('[pro] these items are embedded in the Worker bundle: keep pro-src/ out of public repositories');
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`[pro] ${error.message}`);
    process.exit(1);
  }
}
