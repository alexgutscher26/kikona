import code from '@content/Components/RealtimeVoice/RealtimeVoice.jsx?raw';
import css from '@content/Components/RealtimeVoice/RealtimeVoice.css?raw';
import tailwind from '@tailwind/Components/RealtimeVoice/RealtimeVoice.jsx?raw';
import tsCode from '@ts-default/Components/RealtimeVoice/RealtimeVoice.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/RealtimeVoice/RealtimeVoice.tsx?raw';

export const realtimeVoice = {
  dependencies: 'None',
  usage: `import RealtimeVoice from './RealtimeVoice';

<RealtimeVoice />

// Or bring your own conversation:
<RealtimeVoice
  preset="support"
  modelName="Relay Voice 3"
  speed={1}
  showWaveform
  enableSounds
  pauseOnHover
  dialogues={[
    { speaker: 'user', text: 'The export button stopped working this morning.' },
    { speaker: 'agent', text: 'I can see a failed job at 08:14 — retrying it now with a clean queue binding.' },
    { speaker: 'user', text: 'Will customers notice?' },
    { speaker: 'agent', text: 'No. The export is queued and will finish in about ninety seconds.' }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
