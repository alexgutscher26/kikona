import code from '@content/Components/FacebookCard/FacebookCard.jsx?raw';
import css from '@content/Components/FacebookCard/FacebookCard.css?raw';
import tailwind from '@tailwind/Components/FacebookCard/FacebookCard.jsx?raw';
import tsCode from '@ts-default/Components/FacebookCard/FacebookCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/FacebookCard/FacebookCard.tsx?raw';

export const facebookCard = {
  dependencies: `motion`,
  usage: `import FacebookCard from './FacebookCard';

<FacebookCard
  username="kinora.ui"
  name="Kinora UI"
  avatarUrl="/avatar.png"
  bannerUrl="/cover.jpg"
  bio="Designing micro-interactions and animated React components."
  friends="15K"
  mutualFriends={23}
/>

<FacebookCard
  username="kinora.ui"
  text="Connect on"
  linkText="Facebook"
  enableCardTilt
  cardTiltMaxRotate={5}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
