import code from '@content/Components/IconDock/IconDock.jsx?raw';
import css from '@content/Components/IconDock/IconDock.css?raw';
import tailwind from '@tailwind/Components/IconDock/IconDock.jsx?raw';
import tsCode from '@ts-default/Components/IconDock/IconDock.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/IconDock/IconDock.tsx?raw';

export const iconDock = {
  dependencies: 'None',
  usage: `import IconDock from './IconDock';

<IconDock
  labels={false}
  activeId="editor"
  size={60}
  onSelect={item => console.log(item.id)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
