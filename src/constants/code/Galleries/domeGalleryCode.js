import code from '@content/Galleries/DomeGallery/DomeGallery.jsx?raw';
import css from '@content/Galleries/DomeGallery/DomeGallery.css?raw';
import tailwind from '@tailwind/Galleries/DomeGallery/DomeGallery.jsx?raw';
import tsCode from '@ts-default/Galleries/DomeGallery/DomeGallery.tsx?raw';
import tsTailwind from '@ts-tailwind/Galleries/DomeGallery/DomeGallery.tsx?raw';

export const domeGallery = {
  dependencies: `@use-gesture/react`,
  usage: `import DomeGallery from './DomeGallery';
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <DomeGallery />
    </div>
  );
}`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
