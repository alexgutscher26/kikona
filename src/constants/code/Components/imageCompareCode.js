import code from '@content/Components/ImageCompare/ImageCompare.jsx?raw';
import css from '@content/Components/ImageCompare/ImageCompare.css?raw';
import tailwind from '@tailwind/Components/ImageCompare/ImageCompare.jsx?raw';
import tsCode from '@ts-default/Components/ImageCompare/ImageCompare.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/ImageCompare/ImageCompare.tsx?raw';

export const imageCompare = {
  dependencies: `motion`,
  usage: `import ImageCompare from './ImageCompare';

<ImageCompare
  beforeSrc="/day.jpg"
  afterSrc="/night.jpg"
  beforeLabel="Day"
  afterLabel="Night"
/>

// Drag-only, with auto play and a starting offset
<ImageCompare
  beforeSrc="/before.jpg"
  afterSrc="/after.jpg"
  beforeLabel="Before"
  afterLabel="After"
  mode="drag"
  initial={35}
  autoPlay
  duration={6}
  onChange={value => console.log(value)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
