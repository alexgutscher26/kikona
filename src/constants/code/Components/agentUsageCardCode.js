import code from '@content/Components/AgentUsageCard/AgentUsageCard.jsx?raw';
import css from '@content/Components/AgentUsageCard/AgentUsageCard.css?raw';
import tailwind from '@tailwind/Components/AgentUsageCard/AgentUsageCard.jsx?raw';
import tsCode from '@ts-default/Components/AgentUsageCard/AgentUsageCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/AgentUsageCard/AgentUsageCard.tsx?raw';

export const agentUsageCard = {
  dependencies: 'None',
  usage: `import AgentUsageCard from './AgentUsageCard';

<AgentUsageCard
  title="Site Reliability Agent"
  description="Autonomous incident mitigation and cluster telemetry."
  usedHours={185}
  totalHours={320}
  resetLabel="Resets in 8 days"
  defaultWorking
  defaultExpanded={false}
  onWorkingChange={working => console.log('agent working:', working)}
/>

// Or itemise the hourly spend yourself:
<AgentUsageCard
  title="Research Agent"
  costItems={[
    { id: 'model', name: 'GPT-5 Mini', role: 'Reasoning', cost: 0.32 },
    { id: 'browser', name: 'Headless Browser', role: 'Tool Runtime', cost: 0.18 }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
