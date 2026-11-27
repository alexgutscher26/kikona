import code from '@content/Components/InstagramCard/InstagramCard.jsx?raw';
import css from '@content/Components/InstagramCard/InstagramCard.css?raw';
import tailwind from '@tailwind/Components/InstagramCard/InstagramCard.jsx?raw';
import tsCode from '@ts-default/Components/InstagramCard/InstagramCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/InstagramCard/InstagramCard.tsx?raw';

export const instagramCard = {
  dependencies: `motion`,
  usage: `import InstagramCard from './InstagramCard';

<InstagramCard
  username="kinora.ui"
  name="Kinora UI"
  avatarUrl="/avatar.png"
  bio="Designing micro-interactions and animated React components."
  posts={42}
  followers="25K"
  following={10}
/>

<InstagramCard
  username="kinora.ui"
  text="Follow me on"
  linkText="Instagram"
  enableCardTilt
  cardTiltMaxRotate={5}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
