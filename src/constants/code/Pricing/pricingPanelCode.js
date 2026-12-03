import code from '@content/Pricing/PricingPanel/PricingPanel.jsx?raw';
import css from '@content/Pricing/PricingPanel/PricingPanel.css?raw';
import tailwind from '@tailwind/Pricing/PricingPanel/PricingPanel.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingPanel/PricingPanel.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingPanel/PricingPanel.tsx?raw';

export const pricingPanel = {
  usage: `import PricingPanel from './PricingPanel';

<PricingPanel
  plan="Pro"
  usageLabel="pageviews"
  usageMax={20000000}
  usageDefault={2000000}
  onPeriodChange={period => console.log(period)}
  onUsageChange={value => console.log(value)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
