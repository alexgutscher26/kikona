import code from '@content/Galleries/ImageCompare/ImageCompare.jsx?raw';
import css from '@content/Galleries/ImageCompare/ImageCompare.css?raw';
import tailwind from '@tailwind/Galleries/ImageCompare/ImageCompare.jsx?raw';
import tsCode from '@ts-default/Galleries/ImageCompare/ImageCompare.tsx?raw';
import tsTailwind from '@ts-tailwind/Galleries/ImageCompare/ImageCompare.tsx?raw';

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
