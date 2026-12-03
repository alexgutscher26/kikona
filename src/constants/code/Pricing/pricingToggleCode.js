import code from '@content/Pricing/PricingToggle/PricingToggle.jsx?raw';
import css from '@content/Pricing/PricingToggle/PricingToggle.css?raw';
import tailwind from '@tailwind/Pricing/PricingToggle/PricingToggle.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingToggle/PricingToggle.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingToggle/PricingToggle.tsx?raw';

export const pricingToggle = {
  usage: `import PricingToggle from './PricingToggle';

<PricingToggle
  plan="Pro"
  monthlyPrice={19}
  yearlyPrice={15}
  savingLabel="Save 20%"
  onChange={({ period, price }) => console.log(period, price)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
