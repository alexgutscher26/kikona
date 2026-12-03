import code from '@content/Agents/BotAvatar/BotAvatar.jsx?raw';
import css from '@content/Agents/BotAvatar/BotAvatar.css?raw';
import tailwind from '@tailwind/Agents/BotAvatar/BotAvatar.jsx?raw';
import tsCode from '@ts-default/Agents/BotAvatar/BotAvatar.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/BotAvatar/BotAvatar.tsx?raw';

export const botAvatar = {
  dependencies: 'None',
  usage: `import BotAvatar from './BotAvatar';

<BotAvatar
  type="clover"
  state="working"
  size={96}
  color="#c6b5ff"
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
