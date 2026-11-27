const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const FRAMEWORKS = [
  { id: 'react', label: 'React', language: 'jsx' },
  { id: 'next', label: 'Next.js', language: 'jsx' },
  { id: 'astro', label: 'Astro', language: 'jsx' }
];

/**
 * Astro moves module setup into frontmatter and needs a client directive on
 * the React island. `client:only` is deliberate: several Kinora components use
 * canvas/WebGL and cannot be server-rendered.
 */
const buildAstroSnippet = (usage, componentName) => {
  if (!usage) return usage;

  // Everything before the first JSX tag belongs in frontmatter: imports,
  // callback declarations and any other module-level setup.
  const firstTag = usage.search(/<[A-Za-z]/);
  const head = firstTag === -1 ? usage : usage.slice(0, firstTag);
  const body = firstTag === -1 ? '' : usage.slice(firstTag).trim();
  const frontmatterLines = head
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  let island = body;
  if (componentName) {
    const tag = new RegExp(`<${escapeRegExp(componentName)}(?=[\\s/>])`);
    island = body.replace(tag, `<${componentName} client:only="react"`);
  }

  const frontmatter = `---\n${frontmatterLines.join('\n')}${frontmatterLines.length ? '\n' : ''}---\n\n`;
  return `${frontmatter}${island}`;
};

export const buildFrameworkSnippet = (usage, componentName, framework = 'react') => {
  if (!usage) return usage;

  if (framework === 'next') {
    if (/^\s*['"]use client['"];?/m.test(usage)) return usage;
    return `'use client';\n\n${usage}`;
  }

  if (framework === 'astro') return buildAstroSnippet(usage, componentName);

  return usage;
};

export const frameworkLanguage = framework => FRAMEWORKS.find(item => item.id === framework)?.language || 'jsx';
