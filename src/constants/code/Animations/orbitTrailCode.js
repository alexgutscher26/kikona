import code from '@content/Animations/OrbitTrail/OrbitTrail.jsx?raw';
import css from '@content/Animations/OrbitTrail/OrbitTrail.css?raw';
import tailwind from '@tailwind/Animations/OrbitTrail/OrbitTrail.jsx?raw';
import tsCode from '@ts-default/Animations/OrbitTrail/OrbitTrail.tsx?raw';
import tsTailwind from '@ts-tailwind/Animations/OrbitTrail/OrbitTrail.tsx?raw';

export const orbitTrail = {
  dependencies: 'None',
  usage: `import OrbitTrail from './OrbitTrail';

<OrbitTrail
  count={4}
  size={340}
  speed={9}
  dotSize={6}
  glow
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
