import code from '@content/Components/GithubCard/GithubCard.jsx?raw';
import css from '@content/Components/GithubCard/GithubCard.css?raw';
import tailwind from '@tailwind/Components/GithubCard/GithubCard.jsx?raw';
import tsCode from '@ts-default/Components/GithubCard/GithubCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/GithubCard/GithubCard.tsx?raw';

export const githubCard = {
  dependencies: `motion`,
  usage: `import GithubCard from './GithubCard';

<GithubCard username="octocat" name="The Octocat" year={2026} themeScheme="green" />

<GithubCard
  username="octocat"
  text="Follow me on"
  linkText="GitHub"
  themeScheme="purple"
  enableCardTilt
  cardTiltMaxRotate={5}
/>

// Static data, no network requests
<GithubCard
  username="octocat"
  contributionsData={contributions}
  totalContributions={total}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
