import code from '@content/Components/BorderBeam/BorderBeam.jsx?raw';
import css from '@content/Components/BorderBeam/BorderBeam.css?raw';
import tailwind from '@tailwind/Components/BorderBeam/BorderBeam.jsx?raw';
import tsCode from '@ts-default/Components/BorderBeam/BorderBeam.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/BorderBeam/BorderBeam.tsx?raw';

export const borderBeam = {
  usage: `import BorderBeam from './BorderBeam';

<BorderBeam
  size="small"
  duration={6}
  borderRadius={14}
  colors={['#b46bff', '#66d9ff', '#ff8ec9']}
>
  <button className="my-button">Get started</button>
</BorderBeam>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
