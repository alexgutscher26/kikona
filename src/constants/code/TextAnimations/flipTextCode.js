import code from '@content/TextAnimations/FlipText/FlipText.jsx?raw';
import css from '@content/TextAnimations/FlipText/FlipText.css?raw';
import tailwind from '@tailwind/TextAnimations/FlipText/FlipText.jsx?raw';
import tsCode from '@ts-default/TextAnimations/FlipText/FlipText.tsx?raw';
import tsTailwind from '@ts-tailwind/TextAnimations/FlipText/FlipText.tsx?raw';

export const flipText = {
  usage: `import FlipText from './FlipText';

<FlipText
  text="Flip into view"
  duration={2.2}
  delay={0}
  stagger={0.25}
  loop
  axis="x"
  perspective={500}
  fontSize="clamp(2.5rem, 8vw, 5rem)"
  fontWeight={800}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
