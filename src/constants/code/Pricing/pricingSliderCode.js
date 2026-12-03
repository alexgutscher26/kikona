import code from '@content/Pricing/PricingSlider/PricingSlider.jsx?raw';
import css from '@content/Pricing/PricingSlider/PricingSlider.css?raw';
import tailwind from '@tailwind/Pricing/PricingSlider/PricingSlider.jsx?raw';
import tsCode from '@ts-default/Pricing/PricingSlider/PricingSlider.tsx?raw';
import tsTailwind from '@ts-tailwind/Pricing/PricingSlider/PricingSlider.tsx?raw';

export const pricingSlider = {
  usage: `import PricingSlider from './PricingSlider';

<PricingSlider
  plan="Team"
  basePrice={29}
  perUnit={6}
  maxUnits={50}
  defaultUnits={10}
  unitLabel="seat"
  onChange={({ units, total }) => console.log(units, total)}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
