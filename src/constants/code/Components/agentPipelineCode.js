import code from '@content/Components/AgentPipeline/AgentPipeline.jsx?raw';
import css from '@content/Components/AgentPipeline/AgentPipeline.css?raw';
import tailwind from '@tailwind/Components/AgentPipeline/AgentPipeline.jsx?raw';
import tsCode from '@ts-default/Components/AgentPipeline/AgentPipeline.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/AgentPipeline/AgentPipeline.tsx?raw';

export const agentPipeline = {
  dependencies: 'None',
  usage: `import AgentPipeline from './AgentPipeline';

<AgentPipeline
  preset="incident"
  flow="success"
  cycleFlows
  autoPlay
  speed={1}
  travelDuration={0.7}
  pauseOnHover
  theme="dark"
/>

// Or hand it your own team:
<AgentPipeline
  taskTitle="Weekly churn report"
  agents={[
    {
      name: 'Scout',
      role: 'Researcher',
      activity: 'Pulling churn cohorts',
      handoff: 'cohorts ready for analysis',
      duration: 3,
      colors: ['#c084fc', '#7c3aed'],
      events: ['Querying warehouse', 'Segmenting by plan']
    },
    {
      name: 'Writer',
      role: 'Analyst',
      activity: 'Writing the summary',
      duration: 3.2,
      events: ['Drafting findings', 'Shipping the report']
    }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
