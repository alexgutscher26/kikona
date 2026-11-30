import code from '@content/Components/CognitivePulseMonitor/CognitivePulseMonitor.jsx?raw';
import css from '@content/Components/CognitivePulseMonitor/CognitivePulseMonitor.css?raw';
import tailwind from '@tailwind/Components/CognitivePulseMonitor/CognitivePulseMonitor.jsx?raw';
import tsCode from '@ts-default/Components/CognitivePulseMonitor/CognitivePulseMonitor.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/CognitivePulseMonitor/CognitivePulseMonitor.tsx?raw';

export const cognitivePulseMonitor = {
  dependencies: 'None',
  usage: `import CognitivePulseMonitor from './CognitivePulseMonitor';

<CognitivePulseMonitor
  autoPlay
  speed={1}
  cycle
  pauseOnHover
  theme="dark"
  onSequenceComplete={() => console.log('Telemetry cycle concluded')}
/>

// Or hand it your own reasoning trace:
<CognitivePulseMonitor
  tasks={[
    {
      id: 'incident-review',
      title: 'Reconstruct the checkout outage timeline',
      phase: 'Reading traces',
      steps: [
        'Pull spans for checkout-api',
        'Align the 14:03 latency spike',
        'Confirm the pool exhaustion window'
      ]
    }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
