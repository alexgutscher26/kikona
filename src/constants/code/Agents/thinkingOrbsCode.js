import code from '@content/Agents/ThinkingOrbs/ThinkingOrbs.jsx?raw';
import css from '@content/Agents/ThinkingOrbs/ThinkingOrbs.css?raw';
import tailwind from '@tailwind/Agents/ThinkingOrbs/ThinkingOrbs.jsx?raw';
import tsCode from '@ts-default/Agents/ThinkingOrbs/ThinkingOrbs.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/ThinkingOrbs/ThinkingOrbs.tsx?raw';

export const thinkingOrbs = {
  dependencies: 'None',
  usage: `import ThinkingOrbs from './ThinkingOrbs';

<ThinkingOrbs state="listening" size={64} />
<ThinkingOrbs state="searching" size={32} speed={1.4} />`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
