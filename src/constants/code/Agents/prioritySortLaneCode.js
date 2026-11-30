import code from '@content/Agents/PrioritySortLane/PrioritySortLane.jsx?raw';
import css from '@content/Agents/PrioritySortLane/PrioritySortLane.css?raw';
import tailwind from '@tailwind/Agents/PrioritySortLane/PrioritySortLane.jsx?raw';
import tsCode from '@ts-default/Agents/PrioritySortLane/PrioritySortLane.tsx?raw';
import tsTailwind from '@ts-tailwind/Agents/PrioritySortLane/PrioritySortLane.tsx?raw';

export const prioritySortLane = {
  dependencies: 'None',
  usage: `import PrioritySortLane from './PrioritySortLane';

<PrioritySortLane
  autoPlay
  speed={1}
  cycle
  pauseOnHover
  laneLabel="Engine Roadmap"
  onSequenceComplete={() => console.log('Sort lane rebalanced')}
/>

// Or feed the lane your own priority queue:
<PrioritySortLane
  laneLabel="Incident Triage"
  initialTasks={[
    { id: 'pager', title: 'Page the on-call engineer', priority: 'critical' },
    { id: 'postmortem', title: 'Draft the incident postmortem', priority: 'medium' },
    { id: 'archive', title: 'Archive stale dashboards', priority: 'low', status: 'done' }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
