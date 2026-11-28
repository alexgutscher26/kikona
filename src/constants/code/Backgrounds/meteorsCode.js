import code from '@content/Backgrounds/Meteors/Meteors.jsx?raw';
import css from '@content/Backgrounds/Meteors/Meteors.css?raw';
import tailwind from '@tailwind/Backgrounds/Meteors/Meteors.jsx?raw';
import tsCode from '@ts-default/Backgrounds/Meteors/Meteors.tsx?raw';
import tsTailwind from '@ts-tailwind/Backgrounds/Meteors/Meteors.tsx?raw';

export const meteors = {
  usage: `import Meteors from './Meteors';

<div style={{ position: 'relative', height: 400, overflow: 'hidden', background: '#0b0b12' }}>
  <Meteors number={16} color="#ffffff" angle={215} length={140} duration={6} />
</div>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
