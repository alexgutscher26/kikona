import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkShowcase, KNOWN_COMPONENTS, validateShowcaseEntry } from './showcaseData.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SHOWCASE_FILE = path.join(ROOT, 'src/constants/Showcase.js');
export const SHOWCASE_DIR = path.join(ROOT, 'public/assets/showcase');
const isHttpUrl = value => {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password;
  } catch {
    return false;
  }
};

const readEntries = async () => {
  const module = await import(`${pathToFileURL(SHOWCASE_FILE).href}?t=${Date.now()}`);
  return module.SHOWCASE_ITEMS;
};
const writeEntries = entries =>
  fs.writeFileSync(SHOWCASE_FILE, `export const SHOWCASE_ITEMS = ${JSON.stringify(entries, null, 2)};\n`);

const parseArgs = argv => {
  const values = {};
  const flags = new Set();
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith('--')) continue;
    const key = arg.slice(2);
    const next = argv[index + 1];
    if (next && !next.startsWith('--')) {
      values[key] = next;
      index += 1;
    } else {
      flags.add(key);
    }
  }
  return { values, flags };
};

const normalizeComponent = value => {
  const name = String(value || '')
    .trim()
    .replace(/^<\s*/, '')
    .replace(/\s*\/?>$/, '')
    .trim();
  return [...KNOWN_COMPONENTS].find(component => component.toLowerCase() === name.toLowerCase());
};

const slugify = value =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const main = async () => {
  const { values, flags } = parseArgs(process.argv.slice(2));
  const entries = await readEntries();

  if (flags.has('check')) {
    const errors = checkShowcase(entries, {
      imageExists: image => fs.existsSync(path.join(ROOT, 'public', image))
    });
    if (errors.length) {
      console.error(`Showcase check failed:\n- ${errors.join('\n- ')}`);
      process.exitCode = 1;
      return;
    }
    console.log(`Showcase check passed: ${entries.length} entries.`);
    return;
  }

  if (!flags.has('add')) {
    console.log('Usage: npm run showcase:check');
    console.log(
      '       npm run showcase:add -- --name "Ada" --url https://example.com --using Silk --image ./screenshot.png'
    );
    return;
  }

  const component = normalizeComponent(values.using);
  if (!component) throw new Error(`Unknown component "${values.using}"`);
  if (!values.name || !values.url || !values.image) throw new Error('--name, --url and --image are required');
  if (!isHttpUrl(values.url)) throw new Error('--url must be a public http(s) URL');
  if (entries.some(entry => entry.url === values.url)) throw new Error('That URL is already in the showcase');

  const imageSource = path.resolve(process.cwd(), values.image);
  if (!fs.existsSync(imageSource)) throw new Error(`Image not found: ${imageSource}`);

  fs.mkdirSync(SHOWCASE_DIR, { recursive: true });
  const filename = `showcase-${slugify(values.name)}.webp`;
  const destination = path.join(SHOWCASE_DIR, filename);
  if (fs.existsSync(destination) && !flags.has('force')) {
    throw new Error(`${path.relative(ROOT, destination)} already exists; pass --force to replace it`);
  }

  const { default: sharp } = await import('sharp');
  await sharp(imageSource)
    .rotate()
    .resize(1200, 750, { fit: 'cover', position: 'top' })
    .webp({ quality: 82 })
    .toFile(destination);

  const entry = {
    name: values.name.trim(),
    url: values.url,
    using: `<${component} />`,
    image: `/assets/showcase/${filename}`
  };
  const errors = validateShowcaseEntry(entry, {
    imageExists: image => fs.existsSync(path.join(ROOT, 'public', image))
  });
  if (errors.length) throw new Error(errors.join('; '));

  writeEntries(/** @type {any[]} */ ([...entries, entry]));
  console.log(`Added ${entry.name} using <${component} />.`);
  console.log(`Screenshot: ${path.relative(ROOT, destination)} (1200×750 WebP)`);
  console.log('Run npm run build so the showcase chunk and generated pages include it.');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
