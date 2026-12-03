import code from '@content/Agents/VoiceGlow/VoiceGlow.jsx?raw';
import css from '@content/Agents/VoiceGlow/VoiceGlow.css?raw';
import tailwind from '@tailwind/Agents/VoiceGlow/VoiceGlow.jsx?raw';
import tsCode from '@ts-default/Agents/VoiceGlow/VoiceGlow.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/VoiceGlow/VoiceGlow.tsx?raw';

export const voiceGlow = {
  dependencies: 'None',
  usage: `import VoiceGlow from './VoiceGlow';

<VoiceGlow
  state="listening"
  level={() => microphoneLevel}
  palette="colorful"
  reach={112}
>
  <ChatInput />
</VoiceGlow>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
