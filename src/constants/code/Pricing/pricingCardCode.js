import code from '@content/Pricing/PricingCard/PricingCard.jsx?raw';
import css from '@content/Pricing/PricingCard/PricingCard.css?raw';
import tailwind from '@tailwind/Pricing/PricingCard/PricingCard.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingCard/PricingCard.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingCard/PricingCard.tsx?raw';

export const pricingCard = {
  usage: `import PricingCard from './PricingCard';

<PricingCard
  plan="Pro"
  price={24}
  period="month"
  features={['Unlimited projects', 'Custom domains', 'Priority support']}
  ctaLabel="Start free trial"
  featured
  accent="#8b5cf6"
  onSelect={({ plan, price }) => console.log(plan, price)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
