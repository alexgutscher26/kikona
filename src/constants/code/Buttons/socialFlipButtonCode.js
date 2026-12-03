import code from '@content/Buttons/SocialFlipButton/SocialFlipButton.jsx?raw';
import css from '@content/Buttons/SocialFlipButton/SocialFlipButton.css?raw';
import tailwind from '@tailwind/Buttons/SocialFlipButton/SocialFlipButton.jsx?raw';
import tsCode from '@ts-default/Buttons/SocialFlipButton/SocialFlipButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/SocialFlipButton/SocialFlipButton.tsx?raw';

export const socialFlipButton = {
  dependencies: ``,
  usage: `import SocialFlipButton from './SocialFlipButton';

<SocialFlipButton
  items={[
    { platform: 'github', href: 'https://github.com' },
    { platform: 'x', href: 'https://x.com' },
    { platform: 'linkedin', href: 'https://www.linkedin.com' },
    { platform: 'email', href: 'mailto:hello@example.com' }
  ]}
  size={44}
  radius={12}
  gap={8}
  stagger={80}
  flipDuration={650}
  labels
  surfaceColor="#ffffff"
  frontColor="#f4f4f5"
  frontTextColor="#18181b"
  backColor="#111118"
  backTextColor="#ffffff"
  accentColor="#8b5cf6"
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
