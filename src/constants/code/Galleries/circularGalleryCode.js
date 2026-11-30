import css from '@content/Galleries/CircularGallery/CircularGallery.css?raw';
import code from '@content/Galleries/CircularGallery/CircularGallery.jsx?raw';
import tailwind from '@tailwind/Galleries/CircularGallery/CircularGallery.jsx?raw';
import tsCode from '@ts-default/Galleries/CircularGallery/CircularGallery.tsx?raw';
import tsTailwind from '@ts-tailwind/Galleries/CircularGallery/CircularGallery.tsx?raw';

export const circularGallery = {
  usage: `import CircularGallery from './CircularGallery'

<div style={{ height: '600px', position: 'relative' }}>
  <CircularGallery
    bend={3}
    textColor="#ffffff"
    borderRadius={0.05}
    scrollEase={0.05}
    onItemClick={(item, index) => console.log(item.text, index)}
  />
</div>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
