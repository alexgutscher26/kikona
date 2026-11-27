const TYPE_DEPENDENCIES = {
  three: '@types/three',
  '@react-three/fiber': '@types/three',
  '@react-three/drei': '@types/three',
  'matter-js': '@types/matter-js'
};

const INSTALL_COMMANDS = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add'
};

/**
 * Normalizes a dependency string/list. `None` and `none` are used by a few
 * code objects to mean "no dependencies", so they must never be installed.
 */
export const parseDependencies = dependencies => {
  const list = Array.isArray(dependencies) ? dependencies : String(dependencies || '').split(/[\s,]+/);
  return [
    ...new Set(
      list
        .map(dependency => String(dependency || '').trim())
        .filter(dependency => dependency && dependency.toLowerCase() !== 'none')
    )
  ];
};

export const getTypeDependencies = dependencies =>
  [
    ...new Set(
      parseDependencies(dependencies)
        .map(dependency => {
          const specifier = dependency.replace(/@[^/@]+$/, '');
          const name = specifier
            .split('/')
            .slice(0, specifier.startsWith('@') ? 2 : 1)
            .join('/');
          return TYPE_DEPENDENCIES[name];
        })
        .filter(Boolean)
    )
  ].sort();

export const generateDependencyCommands = (dependencies = '', language = 'JS') => {
  const parsed = parseDependencies(dependencies);
  if (parsed.length === 0) return null;

  const depsString = parsed.join(' ');

  const typeDependencies = (language || 'JS').toUpperCase() === 'TS' ? getTypeDependencies(parsed) : [];

  return Object.fromEntries(
    Object.entries(INSTALL_COMMANDS).map(([manager, command]) => [
      manager,
      `${command} ${depsString}${typeDependencies.length ? ` && ${command} -D ${typeDependencies.join(' ')}` : ''}`
    ])
  );
};
