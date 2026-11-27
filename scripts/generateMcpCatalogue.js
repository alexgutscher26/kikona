#!/usr/bin/env node
/**
 * Writes `public/mcp/catalogue.json`: the data behind the Kinora MCP server and the Figma plugin.
 *
 * One entry per visible component with its description, tags, docs path, poster, full documented
 * prop schema and the install command for each of the four variants. Dependencies are read from the
 * generated registry, so agents see the same package list the CLI installs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isDryRun, writeGenerated } from './dryRun.js';
import { VARIANTS } from '../src/constants/Information.js';
import { getComponentCatalog } from '../src/utils/catalog.js';
import { readPropSchema } from './checkPropDocs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'public', 'mcp', 'catalogue.json');

const registryItem = (name, variant) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'r', `${name}-${variant}.json`), 'utf8'));

const commandFor = (name, variant, cli) =>
  cli === 'jsrepo'
    ? `npx jsrepo@latest add https://kinora.dev/r/${name}-${variant}`
    : `npx shadcn@latest add @kinora/${name}-${variant}`;

const union = lists => [...new Set(lists.flat())].sort((a, b) => a.localeCompare(b));

const entries = getComponentCatalog().map(item => {
  const { meta } = item;
  const demo = path.join(ROOT, 'src', 'demo', meta.category, `${meta.name}Demo.jsx`);
  const variants = Object.fromEntries(
    VARIANTS.map(variant => {
      const registry = registryItem(meta.name, variant);
      return [
        variant,
        {
          shadcn: commandFor(meta.name, variant, 'shadcn'),
          jsrepo: commandFor(meta.name, variant, 'jsrepo'),
          dependencies: registry.dependencies ?? []
        }
      ];
    })
  );

  return {
    name: meta.name,
    title: item.name,
    slug: item.slug,
    path: item.path,
    docsUrl: meta.docsUrl,
    category: item.category,
    categorySlug: item.categorySlug,
    description: meta.description,
    tags: meta.tags ?? [],
    poster: meta.videoUrl.replace(/\.(webm|mp4)$/i, '.webp'),
    added: meta.added,
    updated: meta.updates?.at(-1)?.date ?? null,
    dependencies: union(Object.values(variants).map(variant => variant.dependencies)),
    variants,
    props: fs.existsSync(demo) ? readPropSchema(demo) : []
  };
});

const body = `${JSON.stringify({ version: 1, components: entries })}\n`;
const dryRun = isDryRun();
writeGenerated(OUTPUT, body, dryRun);

const props = entries.reduce((total, entry) => total + entry.props.length, 0);
const bytes = new TextEncoder().encode(body).length;
console.log(
  `${dryRun ? '[dry-run] would write' : 'MCP catalogue:'} ${entries.length} components, ${props} props, ${(bytes / 1024).toFixed(0)} KB → public/mcp/catalogue.json`
);
