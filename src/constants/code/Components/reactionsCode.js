import code from '@content/Components/Reactions/Reactions.jsx?raw';
import css from '@content/Components/Reactions/Reactions.css?raw';
import tailwind from '@tailwind/Components/Reactions/Reactions.jsx?raw';
import tsCode from '@ts-default/Components/Reactions/Reactions.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/Reactions/Reactions.tsx?raw';

export const reactions = {
  dependencies: ``,
  usage: `import Reactions from './Reactions';

const options = [
  { id: 'celebrate', label: 'Celebrate', icon: '🎉' },
  { id: 'like', label: 'Like', icon: '👍' },
  { id: 'insightful', label: 'Insightful', icon: '💡' }
];

<Reactions
  options={options}
  defaultValue={[
    { id: 'celebrate', count: 9, reacted: false },
    { id: 'like', count: 4, reacted: false },
    { id: 'insightful', count: 1, reacted: true }
  ]}
  onValueChange={(next, change) => save(change)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
