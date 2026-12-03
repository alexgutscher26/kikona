import code from '@content/Agents/VoiceRing/VoiceRing.jsx?raw';
import css from '@content/Agents/VoiceRing/VoiceRing.css?raw';
import tailwind from '@tailwind/Agents/VoiceRing/VoiceRing.jsx?raw';
import tsCode from '@ts-default/Agents/VoiceRing/VoiceRing.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/VoiceRing/VoiceRing.tsx?raw';

export const voiceRing = {
  dependencies: 'None',
  usage: `import VoiceRing from './VoiceRing';

<VoiceRing
  type="ring"
  state="listening"
  size={240}
  level={() => microphoneLevel}
  emotion="neutral"
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
