/* eslint-env node */
import fs from 'fs';
import path from 'path';
import process from 'process';
import ts from 'typescript';
import { isDryRun, writeGenerated } from './dryRun.js';
import { componentManifest } from '../src/constants/componentManifest.js';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUTPUT_PATH = path.join(PUBLIC_DIR, 'llms.txt');
const FULL_OUTPUT_PATH = path.join(PUBLIC_DIR, 'llms-full.txt');
const SITE = 'https://kinora.dev';

const CATEGORY_SLUGS = {
  Animations: 'animations',
  Components: 'components',
  Backgrounds: 'backgrounds',
  TextAnimations: 'text-animations',
  Micro: 'micro',
  Pricing: 'pricing',
  Buttons: 'buttons',
  Navigation: 'navigation',
  Galleries: 'galleries',
  Agents: 'agents'
};

const CATEGORY_ORDER = [
  'TextAnimations',
  'Animations',
  'Backgrounds',
  'Components',
  'Buttons',
  'Navigation',
  'Galleries',
  'Agents',
  'Pricing',
  'Micro'
];
const FULL_CATEGORY_ORDER = [
  'Text Animations',
  'Animations',
  'Backgrounds',
  'Components',
  'Buttons',
  'Navigation',
  'Galleries',
  'Agents',
  'Pricing',
  'Micro'
];

function pascalToTitle(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1 $2')
    .trim();
}

function collectComponents(componentMetadata) {
  const categories = {};

  for (const metadata of Object.values(componentMetadata)) {
    const category = metadata.category;
    if (!category || !CATEGORY_SLUGS[category] || metadata.hidden) continue;

    const compName = metadata.name;
    if (!categories[category]) categories[category] = {};

    categories[category][compName] = {
      name: compName,
      title: metadata.title || pascalToTitle(compName),
      path: metadata.path,
      description: metadata.description || ''
    };
  }
  return categories;
}

function buildComponentSection(category, comps) {
  const entries = Object.values(comps)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(c => {
      const titleHuman = c.title;
      const description = c.description ? c.description.replace(/\s+/g, ' ').trim() : '';
      const descriptionSentence = description.endsWith('.') ? description : description + (description ? '.' : '');
      return `- [${titleHuman}](${SITE}${c.path}): ${descriptionSentence} CLI: \`${c.name}\`.`;
    });
  return `## ${pascalToTitle(category)} (${entries.length})\n\n${entries.join('\n')}\n`;
}

const INTRO_LINES = [
  'Kinora is an open source collection of memorable UI elements - Components, Animations, Backgrounds, Text Animations, and Micro interactions - provided in four implementation variants: JavaScript + CSS, JavaScript + Tailwind, TypeScript + CSS, and TypeScript + Tailwind.',
  'Components are copy-friendly and installable via CLI (jsrepo or shadcn).'
];

const AGENT_NOTES = [
  'Components are organized by semantics first: Text Animations, Animations, Backgrounds, UI Components, Buttons, Navigation, Galleries, Agents, Pricing and Micro (small, satisfying micro-interactions such as switches, buttons and loaders).',
  'Each component has 4 variants. All variants are kept in sync when updated.',
  'Dependencies vary by component (e.g., gsap, motion, three, ogl). Always check and install dependencies before usage.',
  'Everything on kinora.dev is free and open source.'
];

const DOC_LINKS = [
  {
    label: 'Homepage',
    url: SITE,
    note: 'Landing page, quick presentation of the library, testimonials.'
  },
  {
    label: 'Introduction',
    url: `${SITE}/get-started/introduction`,
    note: 'What Kinora is, its six categories, the four flavours (JS or TS, CSS or Tailwind), AI features and the license.'
  },
  {
    label: 'Design Principles',
    url: `${SITE}/get-started/design-principles`,
    note: 'The ten rules behind every component: source ownership, props, four flavours, motion, accessibility, theming, dependencies, AI readability and licensing.'
  },
  {
    label: 'Colors',
    url: `${SITE}/get-started/colors`,
    note: 'The colour tokens: brand, background, surface, text, border, code and control groups, with light and dark values and the var() usage.'
  },
  {
    label: 'Theming',
    url: `${SITE}/get-started/theming`,
    note: 'Theme switching with data-theme and next-themes, token overrides, radius, motion, typography, custom themes and per-component themes.'
  },
  {
    label: 'Styling',
    url: `${SITE}/get-started/styling`,
    note: 'className and style, BEM classes, data-state attributes, the CSS and Tailwind flavours, dynamic variables and responsive rules.'
  },
  {
    label: 'Installation',
    url: `${SITE}/get-started/installation`,
    note: 'Manual copy and CLI commands (jsrepo, shadcn).'
  },
  {
    label: 'Frameworks',
    url: `${SITE}/get-started/frameworks`,
    note: 'Next.js App Router, Vite, Remix/React Router and Astro islands, with the client directive, SSR and canvas caveats.'
  },
  {
    label: 'Recipes',
    url: `${SITE}/get-started/recipes`,
    note: 'Hero with a background and text reveal, a dashboard shell, and a glass card with a hover state.'
  },
  {
    label: 'Upgrading',
    url: `${SITE}/get-started/upgrading`,
    note: 'How to merge component updates into your copy, with the recorded change history.'
  },
  {
    label: 'Registry',
    url: `${SITE}/get-started/registry`,
    note: 'The /r/ JSON: item and index shapes, every field, and consuming it without shadcn or jsrepo.'
  },
  {
    label: 'MCP Setup',
    url: `${SITE}/get-started/mcp`,
    note: 'Set up a MCP server to help you with development.'
  },
  {
    label: 'Agent Skills',
    url: `${SITE}/get-started/agent-skills`,
    note: 'The SKILL.md that teaches an agent to find, install and restyle Kinora components, and where to install it.'
  },
  {
    label: 'Theming for Agents',
    url: `${SITE}/get-started/theming-for-agents`,
    note: 'The kinora-theming skill: global token overrides, per-component variables, named themes and the rules that keep them readable.'
  },
  {
    label: 'LLMs.txt',
    url: `${SITE}/get-started/llms`,
    note: 'The llms.txt index and full reference for AI assistants, and how to point an agent at them.'
  },
  {
    label: 'FAQ',
    url: `${SITE}/get-started/faq`,
    note: 'Variants, Tailwind, SSR, blank canvases, licensing, updates and reading the catalogue as data.'
  },
  {
    label: 'Full component reference',
    url: `${SITE}/llms-full.txt`,
    note: 'Every component with usage examples and complete prop tables.'
  }
];

const CLI_INSTRUCTIONS = {
  shadcn: {
    command: 'npx shadcn@latest add https://kinora.dev/r/<Component>-<LANG>-<STYLE>',
    params: [
      '<LANG>: JS | TS; <STYLE>: CSS | TW',
      'Example: npx shadcn@latest add https://kinora.dev/r/SplitText-JS-CSS'
    ]
  },
  jsrepo: {
    command: 'npx jsrepo@latest add https://kinora.dev/r/<Component>-<LANG>-<STYLE>',
    params: [
      '<LANG>: JS | TS; <STYLE>: CSS | TW',
      'Example: npx jsrepo@latest add https://kinora.dev/r/SplitText-JS-CSS'
    ]
  },
  notes: [
    'Component page URLs use kebab-case paths like /text-animations/split-text.',
    'CLI component identifiers use PascalCase, e.g. SplitText.'
  ]
};

const VARIANT_LINKS = [
  { label: 'JavaScript + CSS (default)', path: 'src/content', note: 'Plain CSS styling; copyable into any React app.' },
  {
    label: 'JavaScript + Tailwind',
    path: 'src/tailwind',
    note: 'Tailwind-first implementations of the same components.'
  },
  { label: 'TypeScript + CSS', path: 'src/ts-default', note: 'Typed variants with plain CSS.' },
  { label: 'TypeScript + Tailwind', path: 'src/ts-tailwind', note: 'Typed Tailwind variants.' }
];

const KEY_DEPENDENCIES = [
  { label: 'GSAP', url: 'https://gsap.com/docs/v3/', note: 'Animation engine used by many motion components.' },
  {
    label: 'Motion (Framer)',
    url: 'https://www.framer.com/motion/',
    note: 'Declarative motion primitives for enter/exit/stagger.'
  },
  { label: 'three.js', url: 'https://threejs.org/docs/', note: '3D engine for backgrounds and interactive visuals.' },
  { label: 'ogl', url: 'https://github.com/oframe/ogl', note: 'Lightweight WebGL; shader-driven backgrounds.' }
];

const MCP_LINKS = [
  {
    label: 'MCP Setup',
    url: `${SITE}/get-started/mcp`,
    note: 'How AI agents can browse/search Kinora.'
  },
  { label: 'Model Context Protocol', url: 'https://modelcontextprotocol.io/', note: 'Protocol reference.' }
];

const DEV_LINKS = [
  {
    label: 'CONTRIBUTING.md',
    url: 'CONTRIBUTING.md',
    note: 'Workflow and quality gates; keep all 4 variants updated for component changes.'
  },
  { label: 'LICENSE', url: 'LICENSE.md', note: 'License information.' }
];

function section(title, lines) {
  return `## ${title}\n\n${lines.join('\n')}\n`;
}

function buildHeader() {
  const intro = [
    '# Kinora',
    '',
    `> ${INTRO_LINES[0]} ${INTRO_LINES[1]}`,
    '',
    'Important notes for agents:',
    '',
    ...AGENT_NOTES.map(l => `- ${l}`),
    ''
  ];
  return intro.join('\n');
}

function buildDocs() {
  const lines = DOC_LINKS.map(l => `- [${l.label}](${l.url}): ${l.note}`);
  return section('Docs', lines);
}

function buildOfficialPorts() {
  return section('Official ports', ['For projects using another framework, use its official port:', '']);
}

function buildCli() {
  const lines = [
    `- shadcn: \`${CLI_INSTRUCTIONS.shadcn.command}\``,
    ...CLI_INSTRUCTIONS.shadcn.params.map(p => `  - ${p}`),
    `- jsrepo: \`${CLI_INSTRUCTIONS.jsrepo.command}\``,
    ...CLI_INSTRUCTIONS.jsrepo.params.map(p => `  - ${p}`),
    '',
    'Notes:',
    '',
    ...CLI_INSTRUCTIONS.notes.map(n => `- ${n}`)
  ];
  return section('CLI', lines);
}

function buildVariants() {
  const lines = VARIANT_LINKS.map(v => `- [${v.label}](${v.path}): ${v.note}`);
  return section('Variants', lines);
}

function buildKeyDependencies() {
  const lines = KEY_DEPENDENCIES.map(d => `- [${d.label}](${d.url}): ${d.note}`);
  return section('Key Dependencies', lines);
}

function buildMcp() {
  const lines = MCP_LINKS.map(d => `- [${d.label}](${d.url}): ${d.note}`);
  return section('MCP', lines);
}

function buildDev() {
  const lines = DEV_LINKS.map(d => `- [${d.label}](${d.url}): ${d.note}`);
  return section('Development', lines);
}

function generateMarkdown(categories) {
  const categorySections = CATEGORY_ORDER.filter(cat => categories[cat]).map(cat =>
    buildComponentSection(cat, categories[cat])
  );

  return [
    buildHeader(),
    buildDocs(),
    buildOfficialPorts(),
    buildCli(),
    ...categorySections,
    buildVariants(),
    buildKeyDependencies(),
    buildMcp(),
    buildDev()
  ].join('\n');
}

const walk = (node, visit) => {
  visit(node);
  ts.forEachChild(node, child => walk(child, visit));
};

const parseSourceFile = file =>
  ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

const clean = value =>
  String(value || '')
    .replace(/\s+/g, ' ')
    .trim();

const readString = node => {
  if (!node) return '';
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.getText();
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return `${readString(node.left)}${readString(node.right)}`;
  }
  if (ts.isParenthesizedExpression(node)) return readString(node.expression);
  return node.getText();
};

const findPropData = ast => {
  /** @type {any} */
  let initializer;
  walk(ast, node => {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === 'propData') initializer = node.initializer;
  });
  if (!initializer) return null;
  if (ts.isCallExpression(initializer) && initializer.expression.getText(ast) === 'useMemo') {
    const callback = /** @type {any} */ (initializer).arguments[0];
    initializer = callback?.body;
    if (initializer && ts.isBlock(initializer)) {
      initializer = initializer.statements.find(ts.isReturnStatement)?.expression;
    }
  }
  while (initializer && ts.isParenthesizedExpression(initializer)) initializer = initializer.expression;
  return initializer && ts.isArrayLiteralExpression(initializer) ? initializer : null;
};

const readPropRows = file => {
  if (!fs.existsSync(file)) return [];
  const ast = parseSourceFile(file);
  const rows = findPropData(ast);
  if (!rows) return [];
  return rows.elements.flatMap(row => {
    if (!ts.isObjectLiteralExpression(row)) return [];
    const fields = new Map(
      row.properties.filter(ts.isPropertyAssignment).map(prop => [prop.name.getText(), prop.initializer])
    );
    const name = clean(readString(fields.get('name')));
    if (!name) return [];
    return [
      {
        name,
        type: clean(readString(fields.get('type'))) || '—',
        default: clean(readString(fields.get('default'))) || '—',
        description: clean(readString(fields.get('description'))) || '—'
      }
    ];
  });
};

const resolveModule = (fromFile, specifier) => {
  const base = specifier.startsWith('@/')
    ? path.resolve(ROOT, 'src', specifier.slice(2))
    : path.resolve(path.dirname(fromFile), specifier);
  const candidates = [base, `${base}.js`, `${base}.jsx`, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.js')];
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
};

const readUsage = file => {
  if (!file || !fs.existsSync(file)) return null;
  const ast = parseSourceFile(file);
  /** @type {string | null} */
  let usage = null;
  walk(ast, node => {
    if (!usage && ts.isPropertyAssignment(node) && node.name.getText(ast) === 'usage') {
      usage = readString(node.initializer);
    }
  });
  return usage ? usage.trim() : null;
};

const usageForDemo = demoFile => {
  if (!fs.existsSync(demoFile)) return null;
  const ast = parseSourceFile(demoFile);
  const modules = [];
  walk(ast, node => {
    if (ts.isImportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (specifier.includes('/constants/code/') || /Code(?:\.js)?$/.test(specifier)) {
        const resolved = resolveModule(demoFile, specifier);
        if (resolved) modules.push(resolved);
      }
    }
  });
  for (const moduleFile of modules) {
    const usage = readUsage(moduleFile);
    if (usage) return usage;
  }
  return null;
};

const escapeCell = value => String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');

const renderPropTable = rows => {
  if (!rows.length) return '_No documented props._';
  return [
    '| Prop | Type | Default | Description |',
    '| --- | --- | --- | --- |',
    ...rows.map(
      row =>
        `| ${escapeCell(row.name)} | ${escapeCell(row.type)} | ${escapeCell(row.default)} | ${escapeCell(row.description)} |`
    )
  ].join('\n');
};

const renderFullComponent = item => {
  const demoFile = path.join(ROOT, 'src/demo', item.meta.category, `${item.meta.name}Demo.jsx`);
  const usage = usageForDemo(demoFile);
  const props = readPropRows(demoFile);
  const fence = usage?.includes('```') ? '````' : '```';
  return [
    `### ${item.name}`,
    '',
    `Canonical URL: ${SITE}${item.path}`,
    '',
    item.meta.description,
    '',
    usage ? `**Usage**\n\n${fence}jsx\n${usage}\n${fence}` : '_No usage example is published for this component._',
    '',
    '**Props**',
    '',
    renderPropTable(props),
    ''
  ].join('\n');
};

const generateFullMarkdown = () => {
  const published = componentManifest.filter(item => !item.hidden);
  const sections = FULL_CATEGORY_ORDER.map(category => {
    const items = published.filter(item => item.category === category).sort((a, b) => a.name.localeCompare(b.name));
    if (!items.length) return '';
    return [`## ${category} (${items.length})`, '', ...items.map(renderFullComponent)].join('\n');
  }).filter(Boolean);

  return [
    '# Kinora full component reference',
    '',
    `> Complete usage examples and prop tables for every published Kinora component. The shorter index is at ${SITE}/llms.txt.`,
    '',
    'Each section lists the canonical page, the published usage example, and every prop documented in the live demo. Prop types and defaults are copied from the demo prop table; an em dash means the demo does not document one.',
    '',
    ...sections,
    '## Source variants',
    '',
    '- JavaScript + CSS: src/content',
    '- JavaScript + Tailwind: src/tailwind',
    '- TypeScript + CSS: src/ts-default',
    '- TypeScript + Tailwind: src/ts-tailwind',
    ''
  ].join('\n');
};

function main() {
  const dryRun = isDryRun();
  const categories = collectComponents(
    Object.fromEntries(
      componentManifest
        .filter(item => !item.hidden)
        .map(item => [item.key, { ...item.meta, title: item.name, path: item.path }])
    )
  );
  const md = generateMarkdown(categories);
  writeGenerated(OUTPUT_PATH, md, dryRun);
  writeGenerated(FULL_OUTPUT_PATH, generateFullMarkdown(), dryRun);
  const rootFile = path.join(ROOT, 'llms.txt');
  if (!dryRun && rootFile !== OUTPUT_PATH && fs.existsSync(rootFile)) {
    try {
      fs.unlinkSync(rootFile);
    } catch {
      /* ignore */
    }
  }
  console.log(
    `${dryRun ? '[dry-run] would generate' : 'Generated'} ${path.relative(ROOT, OUTPUT_PATH)} with dynamic component index.`
  );
  console.log(
    `${dryRun ? '[dry-run] would generate' : 'Generated'} ${path.relative(ROOT, FULL_OUTPUT_PATH)} with usage and prop tables.`
  );
}

main();
