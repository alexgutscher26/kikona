export const KIT_VARIANTS = ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW'];

export const VARIANT_LABELS = {
  'JS-CSS': 'JavaScript + CSS',
  'JS-TW': 'JavaScript + Tailwind',
  'TS-CSS': 'TypeScript + CSS',
  'TS-TW': 'TypeScript + Tailwind'
};

const splitSpec = spec => {
  const at = spec.lastIndexOf('@');
  if (at <= 0) return [spec, 'latest'];
  return [spec.slice(0, at), spec.slice(at + 1)];
};

/**
 * @param {string[]} componentNames PascalCase component names
 * @param {string} variant one of KIT_VARIANTS
 * @param {Record<string, Record<string, string[]>>} dependenciesByVariant generated kit data
 */
export const buildKit = (componentNames, variant, dependenciesByVariant) => {
  const dependencies = {};
  for (const name of componentNames) {
    for (const spec of dependenciesByVariant[name]?.[variant] ?? []) {
      const [packageName, version] = splitSpec(spec);
      dependencies[packageName] = version;
    }
  }

  const sorted = Object.fromEntries(Object.entries(dependencies).sort(([a], [b]) => a.localeCompare(b)));
  const packageJson = JSON.stringify({ dependencies: sorted }, null, 2);
  const specs = Object.entries(sorted).map(([name, version]) => (version === 'latest' ? name : `${name}@${version}`));
  const installCommand = specs.length ? `npm install ${specs.join(' ')}` : '';
  const addCommand = componentNames.length
    ? `npx shadcn@latest add ${componentNames.map(name => `@kinora/${name}-${variant}`).join(' ')}`
    : '';

  return { dependencies: sorted, packageJson, installCommand, addCommand };
};
