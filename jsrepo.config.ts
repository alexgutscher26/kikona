import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Output, type RegistryItem, type RegistryItemFile } from 'jsrepo';
import { output } from '@jsrepo/shadcn';
import { type Category, type Variant } from './src/constants/Information';
import { buildManifest } from './scripts/generateManifest.js';
import { getTypeDependencies } from './src/utils/dependencies.js';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { devDependencies: Record<string, string> };

// devDependencies per registry item name. jsrepo's shadcn output only writes `dependencies`, so these are
// added to the generated item JSON in withLinkedDependencies.
const typeDevDependencies = new Map<string, string[]>();

export default defineConfig({
  registry: {
    name: '@kinora',
    description:
      'An open source collection of animated, interactive & fully customizable React components for building stunning, memorable user interfaces.',
    homepage: 'https://kinora.dev',
    authors: ['Kinora'],
    bugs: 'https://github.com/kinora-ui/kinora/issues',
    repository: 'https://github.com/kinora-ui/kinora',
    tags: [
      'react',
      'javascript',
      'components',
      'web',
      'reactjs',
      'css-animations',
      'component-library',
      'ui-components',
      '3d',
      'ui-library',
      'tailwind',
      'tailwindcss',
      'components',
      'components-library'
    ],
    excludeDeps: ['react'],
    outputs: [withLinkedDependencies(output({ dir: 'public/r', format: true }), 'public/r')],
    // One shape for the registry, the app, SEO and the landing picks: the generated manifest.
    // It also carries the hidden registry-only entries, flagged `hidden: true`.
    items: buildManifest()
      .map(component =>
        defineComponent({
          title: component.meta.name,
          description: component.meta.description,
          category: component.meta.category,
          categories: [component.meta.category],
          meta: component.meta.meta,
          variants: component.meta.variants
        })
      )
      .flat()
  }
});

function withLinkedDependencies(base: Output, dir: string): Output {
  return {
    ...base,
    output: async (registry, options) => {
      await base.output(registry, options);
      for (const item of registry.items) {
        const devDependencies = typeDevDependencies.get(item.name);
        if (!item.registryDependencies?.length && !devDependencies?.length) continue;
        const file = path.join(options.cwd, dir, `${item.name}.json`);
        const json = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (item.registryDependencies?.length) {
          json.registryDependencies = item.registryDependencies.map(name => `${registry.homepage}/r/${name}.json`);
        }
        if (devDependencies?.length) json.devDependencies = devDependencies;
        fs.writeFileSync(file, JSON.stringify(json, null, '\t'));
      }
    }
  };
}

/**
 * Find the @types packages a TS variant needs, based on the packages its files import.
 * The versions come from this repo's own devDependencies, so they stay in line with the runtime packages.
 *
 * @param basePath The path to the component folder.
 * @returns The `@types/*@version` entries to install as devDependencies.
 */
function typesDevDependencies(basePath: string): string[] {
  const imported = new Set<string>();
  for (const file of fs.readdirSync(basePath)) {
    if (!/\.tsx?$/.test(file)) continue;
    const source = fs.readFileSync(`${basePath}/${file}`, 'utf8');
    for (const [, specifier] of source.matchAll(/(?:from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)) {
      imported.add(specifier);
    }
  }
  return getTypeDependencies([...imported]).map(name =>
    pkg.devDependencies[name] ? `${name}@${pkg.devDependencies[name]}` : name
  );
}

/**
 * Define a component to be exposed from the registry. Creates the 4 different variants of the component and ensures the correct files are included.
 *
 * @param title The title of the component.
 * @param description The description of the component.
 * @param category The category of the component.
 * @param categories Organize the component into multiple categories.
 * @param meta Optional meta data for the component.
 * @param variants The variants of the component that are available through the registry (default: all variants)
 * @returns An array of RegistryItem objects.
 */
function defineComponent({
  title,
  description,
  category,
  categories,
  meta,
  variants = ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW']
}: {
  title: string;
  description: string;
  category: Category;
  categories?: string[];
  meta?: Record<string, string>;
  variants?: readonly Variant[];
}): RegistryItem[] {
  const baseItem: Omit<RegistryItem, 'files' | 'name'> = {
    title,
    description,
    type: 'registry:component',
    categories: [category, ...(categories ?? [])],
    meta
  };

  const filesForVariant = (basePath: string, styleFile?: string): RegistryItemFile[] => {
    // Variants without a stylesheet can ship the whole folder as-is.
    if (!styleFile || !fs.existsSync(`${basePath}/${styleFile}`)) return [{ path: basePath }];

    // A folder can't declare a type per file, so variants that ship a stylesheet are listed file by
    // file to give the stylesheet its own type. See defineStylesheet.
    return fs
      .readdirSync(basePath)
      .sort()
      .map((file: string) => (file === styleFile ? defineStylesheet(basePath, file) : { path: `${basePath}/${file}` }));
  };

  const registerTypes = (name: string, basePath: string) => {
    if (!fs.existsSync(basePath)) return;
    const devDependencies = typesDevDependencies(basePath);
    if (devDependencies.length) typeDevDependencies.set(name, devDependencies);
  };

  if (variants.includes('TS-CSS')) registerTypes(`${title}-TS-CSS`, `src/ts-default/${category}/${title}`);
  if (variants.includes('TS-TW')) registerTypes(`${title}-TS-TW`, `src/ts-tailwind/${category}/${title}`);

  // this might warrant a bit of explanation
  // basically we check if the variant is included in the variants array and if so we return the item as part of an array
  // otherwise we return an empty array
  // we then spread that array empty or otherwise into the return array
  return [
    // JS + CSS
    ...(variants.includes('JS-CSS')
      ? [
          {
            ...baseItem,
            name: `${baseItem.title}-JS-CSS`,
            files: filesForVariant(`src/content/${category}/${title}`, `${title}.css`)
          }
        ]
      : []),

    // JS + Tailwind
    ...(variants.includes('JS-TW')
      ? [
          {
            ...baseItem,
            name: `${baseItem.title}-JS-TW`,
            files: filesForVariant(`src/tailwind/${category}/${title}`)
          }
        ]
      : []),

    // TS + CSS
    ...(variants.includes('TS-CSS')
      ? [
          {
            ...baseItem,
            name: `${baseItem.title}-TS-CSS`,
            files: filesForVariant(`src/ts-default/${category}/${title}`, `${title}.css`)
          }
        ]
      : []),

    // TS + Tailwind
    ...(variants.includes('TS-TW')
      ? [
          {
            ...baseItem,
            name: `${baseItem.title}-TS-TW`,
            files: filesForVariant(`src/ts-tailwind/${category}/${title}`)
          }
        ]
      : [])
  ];
}

/**
 * Define a stylesheet to be exposed from the registry.
 *
 * The shadcn CLI parses every file it installs as JavaScript/TypeScript unless the file is typed as
 * `registry:file`, so a stylesheet shipped as `registry:component` makes `shadcn add` fail with
 * `Unexpected token (1:0)`. `registry:file` requires an explicit target, and pointing it at the
 * `components` alias puts the stylesheet next to the component itself so the component's relative
 * `./<Component>.css` import keeps resolving.
 *
 * @param basePath The path to the component folder.
 * @param styleFile The name of the stylesheet inside that folder.
 * @returns A RegistryItemFile object for the stylesheet.
 */
function defineStylesheet(basePath: string, styleFile: string): RegistryItemFile {
  return {
    path: `${basePath}/${styleFile}`,
    type: 'file',
    target: `@components/${styleFile}`
  };
}
