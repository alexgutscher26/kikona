import code from '@content/Pricing/PricingStack/PricingStack.jsx?raw';
import css from '@content/Pricing/PricingStack/PricingStack.css?raw';
import tailwind from '@tailwind/Pricing/PricingStack/PricingStack.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingStack/PricingStack.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingStack/PricingStack.tsx?raw';

export const pricingStack = {
  usage: `import PricingStack from './PricingStack';

<PricingStack
  plans={[
    { name: 'Solo', price: 9, features: ['1 project'] },
    { name: 'Studio', price: 29, featured: true, features: ['Unlimited projects'] },
    { name: 'Agency', price: 89, features: ['Team seats'] }
  ]}
  accent="#8b5cf6"
  onSelect={(plan) => console.log(plan.name)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
