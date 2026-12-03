#!/usr/bin/env node
/**
 * Scaffolds a new component across the repository.
 *
 * Usage:
 *   npm run new:component -- Components MyThing
 *   npm run new:component -- --category "Text Animations" --name MyThing
 *   npm run new:component                    # prompts for category and name
 *   npm run new:component -- Components MyThing --dry-run
 *
 * Creates the four source variants (JS/CSS, JS/Tailwind, TS/CSS, TS/Tailwind), a demo, a preset
 * module, the code-snippet module, an Information.js metadata block, a Categories.js entry and a
 * Components.js lazy loader. Run `npm run manifest` and the registry/SEO generators afterwards.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import readline from 'node:readline/promises';
import prettier from 'prettier';
import { fileURLToPath } from 'node:url';

const CATEGORIES = {
  Animations: { key: 'Animations', label: 'Animations', slug: 'animations', constant: 'animations' },
  Components: { key: 'Components', label: 'Components', slug: 'components', constant: 'components' },
  Backgrounds: { key: 'Backgrounds', label: 'Backgrounds', slug: 'backgrounds', constant: 'backgrounds' },
  TextAnimations: {
    key: 'TextAnimations',
    label: 'Text Animations',
    slug: 'text-animations',
    constant: 'textAnimations'
  },
  Micro: { key: 'Micro', label: 'Micro', slug: 'micro', constant: 'micro' },
  Pricing: { key: 'Pricing', label: 'Pricing', slug: 'pricing', constant: 'pricing' },
  Buttons: { key: 'Buttons', label: 'Buttons', slug: 'buttons', constant: 'buttons' }
};

const argv = process.argv.slice(2);
const valueOf = flag => {
  const inline = argv.find(arg => arg.startsWith(`${flag}=`));
  if (inline) return inline.slice(flag.length + 1);
  const index = argv.indexOf(flag);
  return index >= 0 ? argv[index + 1] : null;
};
const dryRun = argv.includes('--dry-run');
const force = argv.includes('--force');
const ROOT = valueOf('--root')
  ? path.resolve(valueOf('--root'))
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const absolute = relative => path.join(ROOT, relative);
const exists = relative => fs.existsSync(absolute(relative));
const read = relative => fs.readFileSync(absolute(relative), 'utf8');

const positional = [];
for (let index = 0; index < argv.length; index += 1) {
  const arg = argv[index];
  if (arg === '--root' || arg === '--category' || arg === '--name') {
    index += 1;
    continue;
  }
  if (!arg.startsWith('--')) positional.push(arg);
}

// `npm run new:component -- Text Animations Foo` arrives as three positional words.
if (positional[0]?.toLowerCase() === 'text' && positional[1]?.toLowerCase() === 'animations') {
  positional.splice(0, 2, 'TextAnimations');
}

const normalizeCategory = value =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[\s_-]/g, '');
const findCategory = value =>
  Object.values(CATEGORIES).find(category => normalizeCategory(category.label) === normalizeCategory(value));

const toPascal = value =>
  String(value)
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join('');

const ask = async question => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
};

const promptCategory = async () => {
  const list = Object.values(CATEGORIES);
  console.log('Category:');
  list.forEach((category, index) => console.log(`  ${index + 1}. ${category.label}`));
  const answer = await ask('Choose a number or name: ');
  const byIndex = list[Number(answer) - 1];
  return byIndex ?? findCategory(answer);
};

const main = async () => {
  if (!process.stdin.isTTY && !valueOf('--category') && !positional[0]) {
    console.error('Usage: npm run new:component -- <Category> <Name> [--dry-run] [--force]');
    process.exit(1);
  }

  const providedCategory = valueOf('--category') ?? positional[0];
  let category = findCategory(providedCategory);
  if (!category && providedCategory) {
    console.error(
      `Unknown category. Use one of: ${Object.values(CATEGORIES)
        .map(item => item.label)
        .join(', ')}.`
    );
    process.exit(1);
  }
  if (!category) category = await promptCategory();
  if (!category) {
    console.error(
      `Unknown category. Use one of: ${Object.values(CATEGORIES)
        .map(item => item.label)
        .join(', ')}.`
    );
    process.exit(1);
  }

  const rawName = valueOf('--name') ?? positional[1];
  if (!rawName && !process.stdin.isTTY) {
    console.error('Missing component name. Pass it as the second argument or with --name.');
    process.exit(1);
  }
  const name = toPascal(rawName ?? (await ask('Component name (PascalCase): ')));
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) {
    console.error(`Invalid component name "${rawName ?? ''}". Use letters and numbers, starting with a capital.`);
    process.exit(1);
  }

  const camel = name[0].toLowerCase() + name.slice(1);
  const slug = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  const displayName = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  const key = `${category.key}/${name}`;
  const today = new Date().toISOString().slice(0, 10);
  const componentImport = `../../content/${category.key}/${name}/${name}`;
  const codeImport = `../../constants/code/${category.key}/${camel}Code`;

  const files = {
    [`src/content/${category.key}/${name}/${name}.jsx`]: `'use client';

import { useEffect, useState } from 'react';
import './${name}.css';

const ${name} = ({ label = '${name}', color = '#6366f1', speed = 2, pulse = true, className = '' }) => {
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!pulse) return undefined;
    const id = window.setInterval(() => setOn(value => !value), Math.max(0.2, speed) * 1000);
    return () => window.clearInterval(id);
  }, [pulse, speed]);

  return (
    <span className={\`${slug} \${className}\`.trim()} style={{ '--${slug}-color': color }}>
      <span className="${slug}-dot" data-on={pulse ? on : true} />
      <span className="${slug}-label">{label}</span>
    </span>
  );
};

export default ${name};
`,
    [`src/content/${category.key}/${name}/${name}.css`]: `.${slug} {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  font: inherit;
}

.${slug}-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--${slug}-color);
  box-shadow: 0 0 12px var(--${slug}-color);
  transition:
    opacity 300ms ease,
    transform 300ms ease;
}

.${slug}-dot[data-on='false'] {
  opacity: 0.3;
  transform: scale(0.65);
}

.${slug}-label {
  font-size: 0.875rem;
  letter-spacing: 0.01em;
}
`,
    [`src/tailwind/${category.key}/${name}/${name}.jsx`]: `'use client';

import { useEffect, useState } from 'react';

const ${name} = ({ label = '${name}', color = '#6366f1', speed = 2, pulse = true, className = '' }) => {
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!pulse) return undefined;
    const id = window.setInterval(() => setOn(value => !value), Math.max(0.2, speed) * 1000);
    return () => window.clearInterval(id);
  }, [pulse, speed]);

  return (
    <span className={\`inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-inherit \${className}\`.trim()}>
      <span
        className="h-2.5 w-2.5 rounded-full transition-[opacity,transform] duration-300"
        style={{
          backgroundColor: color,
          boxShadow: \`0 0 12px \${color}\`,
          opacity: pulse && !on ? 0.3 : 1,
          transform: pulse && !on ? 'scale(0.65)' : 'scale(1)'
        }}
      />
      <span className="text-sm tracking-wide">{label}</span>
    </span>
  );
};

export default ${name};
`,
    [`src/ts-default/${category.key}/${name}/${name}.tsx`]: `'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import './${name}.css';

export interface ${name}Props {
  label?: string;
  color?: string;
  speed?: number;
  pulse?: boolean;
  className?: string;
}

const ${name} = ({ label = '${name}', color = '#6366f1', speed = 2, pulse = true, className = '' }: ${name}Props) => {
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!pulse) return undefined;
    const id = window.setInterval(() => setOn(value => !value), Math.max(0.2, speed) * 1000);
    return () => window.clearInterval(id);
  }, [pulse, speed]);

  return (
    <span className={\`${slug} \${className}\`.trim()} style={{ '--${slug}-color': color } as CSSProperties}>
      <span className="${slug}-dot" data-on={pulse ? on : true} />
      <span className="${slug}-label">{label}</span>
    </span>
  );
};

export default ${name};
`,
    [`src/ts-default/${category.key}/${name}/${name}.css`]: `.${slug} {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  font: inherit;
}

.${slug}-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--${slug}-color);
  box-shadow: 0 0 12px var(--${slug}-color);
  transition:
    opacity 300ms ease,
    transform 300ms ease;
}

.${slug}-dot[data-on='false'] {
  opacity: 0.3;
  transform: scale(0.65);
}

.${slug}-label {
  font-size: 0.875rem;
  letter-spacing: 0.01em;
}
`,
    [`src/ts-tailwind/${category.key}/${name}/${name}.tsx`]: `'use client';

import { useEffect, useState } from 'react';

export interface ${name}Props {
  label?: string;
  color?: string;
  speed?: number;
  pulse?: boolean;
  className?: string;
}

const ${name} = ({ label = '${name}', color = '#6366f1', speed = 2, pulse = true, className = '' }: ${name}Props) => {
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!pulse) return undefined;
    const id = window.setInterval(() => setOn(value => !value), Math.max(0.2, speed) * 1000);
    return () => window.clearInterval(id);
  }, [pulse, speed]);

  return (
    <span className={\`inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-inherit \${className}\`.trim()}>
      <span
        className="h-2.5 w-2.5 rounded-full transition-[opacity,transform] duration-300"
        style={{
          backgroundColor: color,
          boxShadow: \`0 0 12px \${color}\`,
          opacity: pulse && !on ? 0.3 : 1,
          transform: pulse && !on ? 'scale(0.65)' : 'scale(1)'
        }}
      />
      <span className="text-sm tracking-wide">{label}</span>
    </span>
  );
};

export default ${name};
`,
    [`src/demo/${category.key}/${name}Demo.jsx`]: `import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import ${name} from '${componentImport}';
import { ${camel} } from '${codeImport}';

const DEFAULT_PROPS = {
  label: '${name}',
  color: '#6366f1',
  speed: 2,
  pulse: true,
  className: ''
};

const ${name}Demo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { label, color, speed, pulse, className } = props;

  const propData = useMemo(
    () => [
      { name: 'label', type: 'string', default: "'${name}'", description: 'Text shown next to the status dot.' },
      { name: 'color', type: 'string', default: "'#6366f1'", description: 'Colour of the dot and its glow.' },
      { name: 'speed', type: 'number', default: '2', description: 'Seconds between pulses.' },
      {
        name: 'pulse',
        type: 'boolean',
        default: 'true',
        description: 'Animates the dot; turn it off for a static badge.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra classes for the badge.' }
    ],
    []
  );

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            className="demo-container"
            h={{ base: 300, md: 340 }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            bg="gray.900"
            borderRadius="xl"
          >
            <${name} label={label} color={color} speed={speed} pulse={pulse} className={className} />
          </Box>

          <Customize>
            <PreviewSlider
              title="Speed"
              min={0.5}
              max={6}
              step={0.5}
              value={speed}
              valueUnit="s"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSwitch title="Pulse" isChecked={pulse} onChange={value => updateProp('pulse', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={${camel}} componentName="${name}" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ${name}Demo;
`,
    [`src/demo/${category.key}/presets/${name}.js`]: `export const LOOK = {
  label: '${name}',
  color: '#6366f1',
  speed: 2,
  pulse: true
};

export const PRESETS = {
  classic: {},
  slow: { speed: 4 },
  still: { pulse: false }
};

export const PRESET_OPTIONS = [
  { value: 'classic', label: 'Classic' },
  { value: 'slow', label: 'Slow' },
  { value: 'still', label: 'Still' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
`,
    [`src/constants/code/${category.key}/${camel}Code.js`]: `import code from '@content/${category.key}/${name}/${name}.jsx?raw';
import tailwind from '@tailwind/${category.key}/${name}/${name}.jsx?raw';
import tsCode from '@ts-default/${category.key}/${name}/${name}.tsx?raw';
import tsTailwind from '@ts-tailwind/${category.key}/${name}/${name}.tsx?raw';

export const ${camel} = {
  usage: \`import ${name} from './${name}';

<${name} label="${name}" speed={2} />\`,
  code,
  tailwind,
  tsCode,
  tsTailwind
};
`
  };

  const metadata = `  '${key}': {
    videoUrl: '/assets/video/${slug}.webm',
    description: 'A pulsing status badge; replace this description with the real one.',
    category: '${category.key}',
    name: '${name}',
    docsUrl: 'https://kinora.dev/${category.slug}/${slug}',
    tags: [],
    added: '${today}'
  },`;

  const information = read('src/constants/Information.js');
  if (information.includes(`'${key}': {`)) throw new Error(`${key} already exists in src/constants/Information.js.`);
  const marker = `//! ${category.label}`;
  const markerLine = information.indexOf(marker);
  if (markerLine < 0) throw new Error(`Could not find the ${category.label} section in src/constants/Information.js.`);
  const markerEnd = information.indexOf('\n', markerLine);
  const nextInformation = `${information.slice(0, markerEnd + 1)}\n${metadata}${information.slice(markerEnd + 1)}`;

  const categories = read('src/constants/Categories.js');
  if (categories.includes(`'${displayName}'`))
    throw new Error(`${displayName} already exists in src/constants/Categories.js.`);
  const categoryStart = categories.indexOf(`name: '${category.label}'`);
  if (categoryStart < 0) throw new Error(`Could not find the ${category.label} entry in src/constants/Categories.js.`);
  const arrayStart = categories.indexOf('subcategories: [', categoryStart);
  const arrayEnd = categories.indexOf(']', arrayStart);
  if (arrayStart < 0 || arrayEnd < 0) throw new Error(`Could not read the ${category.label} subcategory list.`);
  const arrayBody = categories.slice(arrayStart + 'subcategories: ['.length, arrayEnd);
  const before = categories.slice(0, arrayEnd).replace(/[\s,]*$/, '');
  const nextCategories = arrayBody.includes('\n')
    ? `${before},\n      '${displayName}'\n    ${categories.slice(arrayEnd)}`
    : `${before}, '${displayName}'${categories.slice(arrayEnd)}`;

  const components = read('src/constants/Components.js');
  const loader = `  '${slug}': () => import('../demo/${category.key}/${name}Demo')`;
  if (components.includes(`demo/${category.key}/${name}Demo`)) {
    throw new Error(`A Components.js loader for ${name} already exists.`);
  }
  const blockStart = components.indexOf(`const ${category.constant} = {`);
  if (blockStart < 0)
    throw new Error(`Could not find the ${category.constant} loader block in src/constants/Components.js.`);
  const blockEnd = components.indexOf('\n};', blockStart);
  if (blockEnd < 0) throw new Error(`Could not find the end of the ${category.constant} loader block.`);
  const beforeLoader = components.slice(0, blockEnd).replace(/,\s*$/, '');
  const nextComponents = `${beforeLoader},\n${loader}${components.slice(blockEnd)}`;

  const existing = Object.keys(files).filter(relative => exists(relative));
  if (existing.length && !force) {
    throw new Error(`Refusing to overwrite:\n  ${existing.join('\n  ')}\nPass --force to replace them.`);
  }

  console.log(
    `${dryRun ? 'Would scaffold' : 'Scaffolding'} ${name} in ${category.label} (${category.key}/${name}, /${category.slug}/${slug})`
  );
  for (const relative of Object.keys(files)) console.log(`  ${exists(relative) ? 'replace' : 'create '} ${relative}`);
  console.log(`  edit    src/constants/Information.js (${key})`);
  console.log(`  edit    src/constants/Categories.js ('${displayName}')`);
  console.log(`  edit    src/constants/Components.js (${slug})`);

  if (dryRun) {
    console.log('\nDry run. Nothing was written.');
    return;
  }

  const prettierConfig = (await prettier.resolveConfig(absolute('package.json'))) ?? {};
  for (const [relative, content] of Object.entries(files)) {
    const formatted = await prettier.format(content, { ...prettierConfig, filepath: absolute(relative) });
    fs.mkdirSync(path.dirname(absolute(relative)), { recursive: true });
    fs.writeFileSync(absolute(relative), formatted);
  }
  fs.writeFileSync(absolute('src/constants/Information.js'), nextInformation);
  fs.writeFileSync(absolute('src/constants/Categories.js'), nextCategories);
  fs.writeFileSync(absolute('src/constants/Components.js'), nextComponents);

  console.log(`
Done. Next:
  npm run check:prop-docs
  npm run manifest && npm run registry:build
  npm run llms:text && npm run sitemap && npm run rss
  npm run og:images -- --only ${slug}

Add a recorded preview (npm run previews:record -- --filter ${slug}) and an OG card before publishing.`);
};

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
