import code from '@content/Components/AvatarStack/AvatarStack.jsx?raw';
import css from '@content/Components/AvatarStack/AvatarStack.css?raw';
import tailwind from '@tailwind/Components/AvatarStack/AvatarStack.jsx?raw';
import tsCode from '@ts-default/Components/AvatarStack/AvatarStack.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/AvatarStack/AvatarStack.tsx?raw';

export const avatarStack = {
  dependencies: `motion`,
  usage: `import AvatarStack from './AvatarStack';

<AvatarStack
  people={[
    { name: 'Maya Chen', src: '/avatars/maya.jpg' },
    { name: 'Noah Williams', src: '/avatars/noah.jpg' },
    { name: 'Ava Patel' },
    { name: 'Leo Martins' }
  ]}
  max={4}
  size={52}
/>

// Initials fill in for anyone without a photo
<AvatarStack
  people={[{ name: 'Sofia Rossi' }, { name: 'Kenji Sato' }]}
  overlap={14}
  expand={6}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
