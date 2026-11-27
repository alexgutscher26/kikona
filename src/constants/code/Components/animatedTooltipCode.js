import code from '@content/Components/AnimatedTooltip/AnimatedTooltip.jsx?raw';
import css from '@content/Components/AnimatedTooltip/AnimatedTooltip.css?raw';
import tailwind from '@tailwind/Components/AnimatedTooltip/AnimatedTooltip.jsx?raw';
import tsCode from '@ts-default/Components/AnimatedTooltip/AnimatedTooltip.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/AnimatedTooltip/AnimatedTooltip.tsx?raw';

export const animatedTooltip = {
  dependencies: `motion`,
  usage: `import AnimatedTooltip from './AnimatedTooltip';

const team = [
  { id: 1, name: 'Amara Okafor', designation: 'Design Engineer', image: '/team/amara.jpg' },
  { id: 2, name: 'Kenji Watanabe', designation: 'Frontend Lead', image: '/team/kenji.jpg' },
  { id: 3, name: 'Priya Nair', designation: 'Product Designer', image: '/team/priya.jpg' }
];

<AnimatedTooltip items={team} />

// Pinned above each avatar, bigger, names only
<AnimatedTooltip items={team} size={64} overlap={18} followCursor={false} showRole={false} />`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
