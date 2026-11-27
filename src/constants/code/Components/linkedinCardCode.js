import code from '@content/Components/LinkedinCard/LinkedinCard.jsx?raw';
import css from '@content/Components/LinkedinCard/LinkedinCard.css?raw';
import tailwind from '@tailwind/Components/LinkedinCard/LinkedinCard.jsx?raw';
import tsCode from '@ts-default/Components/LinkedinCard/LinkedinCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/LinkedinCard/LinkedinCard.tsx?raw';

export const linkedinCard = {
  dependencies: `motion`,
  usage: `import LinkedinCard from './LinkedinCard';

<LinkedinCard
  username="kinora-ui"
  name="Kinora UI"
  avatarUrl="/avatar.png"
  bannerUrl="/banner.jpg"
  headline="Animated React components & micro-interactions"
  connections="10K+"
  location="Remote"
/>

<LinkedinCard
  username="kinora-ui"
  text="Connect on"
  linkText="LinkedIn"
  enableCardTilt
  cardTiltMaxRotate={5}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
