import code from '@content/Components/TwitterCard/TwitterCard.jsx?raw';
import css from '@content/Components/TwitterCard/TwitterCard.css?raw';
import tailwind from '@tailwind/Components/TwitterCard/TwitterCard.jsx?raw';
import tsCode from '@ts-default/Components/TwitterCard/TwitterCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/TwitterCard/TwitterCard.tsx?raw';

export const twitterCard = {
  dependencies: `motion`,
  usage: `import TwitterCard from './TwitterCard';

// Fetches public profile data from api.fxtwitter.com
<TwitterCard username="srbh_here" name="Saurabh Sharma" />

// Or pass every field yourself, with no network request
<TwitterCard
  username="kinora_ui"
  name="Kinora UI"
  avatarUrl="/avatar.png"
  bannerUrl="/cover.jpg"
  profileData={{
    bio: 'Designing micro-interactions and animated React components.',
    followers: '12.4K',
    following: '128',
    location: 'Remote',
    website: 'https://kinora.dev',
    joinedDate: 'Joined November 2024'
  }}
/>

<TwitterCard
  username="kinora_ui"
  staticCard
  bannerUrl="/cover.jpg"
  profileData={{ bio: 'Designing on the web.', followers: 12400, following: 128 }}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
