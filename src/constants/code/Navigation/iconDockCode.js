import code from '@content/Navigation/IconDock/IconDock.jsx?raw';
import css from '@content/Navigation/IconDock/IconDock.css?raw';
import tailwind from '@tailwind/Navigation/IconDock/IconDock.jsx?raw';
import tsCode from '@ts-default/Navigation/IconDock/IconDock.tsx?raw';
import tsTailwind from '@ts-tailwind/Navigation/IconDock/IconDock.tsx?raw';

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
