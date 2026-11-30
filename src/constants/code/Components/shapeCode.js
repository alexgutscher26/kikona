import code from '@content/Components/Shape/Shape.jsx?raw';
import css from '@content/Components/Shape/Shape.css?raw';
import tailwind from '@tailwind/Components/Shape/Shape.jsx?raw';
import tsCode from '@ts-default/Components/Shape/Shape.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/Shape/Shape.tsx?raw';

export const shape = {
  dependencies: 'None',
  usage: `import Shape from './Shape';

<Shape name="blob" size={220} color="#a855f7" />

// A stroked contour as a card accent:
<Shape name="flower" size={140} variant="outline" strokeWidth={3} animate="still" />

// A gradient block behind a heading:
<Shape name="squircle" size={280} variant="gradient" color="#a855f7" accent="#38bdf8" rotate={12} />`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
