import code from '@content/Buttons/SliceButton/SliceButton.jsx?raw';
import css from '@content/Buttons/SliceButton/SliceButton.css?raw';
import tailwind from '@tailwind/Buttons/SliceButton/SliceButton.jsx?raw';
import tsCode from '@ts-default/Buttons/SliceButton/SliceButton.tsx?raw';
import tsTailwind from '@ts-tailwind/Buttons/SliceButton/SliceButton.tsx?raw';

export const sliceButton = {
  dependencies: ``,
  usage: `import SliceButton from './SliceButton';

<SliceButton
  size="md"
  radius={12}
  background="#0b0b12"
  textColor="#f8fafc"
  accentColor="#c4b5fd"
  arrow
  onClick={() => openRelease()}
>
  View the release
</SliceButton>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
