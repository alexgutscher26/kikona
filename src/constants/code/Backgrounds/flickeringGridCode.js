import code from '@content/Backgrounds/FlickeringGrid/FlickeringGrid.jsx?raw';
import css from '@content/Backgrounds/FlickeringGrid/FlickeringGrid.css?raw';
import tailwind from '@tailwind/Backgrounds/FlickeringGrid/FlickeringGrid.jsx?raw';
import tsCode from '@ts-default/Backgrounds/FlickeringGrid/FlickeringGrid.tsx?raw';
import tsTailwind from '@ts-tailwind/Backgrounds/FlickeringGrid/FlickeringGrid.tsx?raw';

export const flickeringGrid = {
  usage: `import FlickeringGrid from './FlickeringGrid';

<div style={{ position: 'relative', height: 400, overflow: 'hidden' }}>
  <FlickeringGrid squareSize={4} gap={6} flickerChance={0.3} maxOpacity={0.5} />
</div>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
