import code from '@content/Pricing/PricingTable/PricingTable.jsx?raw';
import css from '@content/Pricing/PricingTable/PricingTable.css?raw';
import tailwind from '@tailwind/Pricing/PricingTable/PricingTable.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingTable/PricingTable.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingTable/PricingTable.tsx?raw';

export const pricingTable = {
  usage: `import PricingTable from './PricingTable';

<PricingTable
  plans={[
    { name: 'Starter', price: 0, features: ['3 projects', 'Community support'] },
    { name: 'Pro', price: 24, featured: true, features: ['Unlimited projects', 'Priority support'] }
  ]}
  ctaLabel="Choose plan"
  accent="#8b5cf6"
  onSelect={(plan) => console.log(plan.name)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
