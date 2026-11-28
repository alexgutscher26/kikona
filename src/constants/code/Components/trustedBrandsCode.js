import code from '@content/Components/TrustedBrands/TrustedBrands.jsx?raw';
import css from '@content/Components/TrustedBrands/TrustedBrands.css?raw';
import tailwind from '@tailwind/Components/TrustedBrands/TrustedBrands.jsx?raw';
import tsCode from '@ts-default/Components/TrustedBrands/TrustedBrands.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/TrustedBrands/TrustedBrands.tsx?raw';

export const trustedBrands = {
  usage: `import TrustedBrands from './TrustedBrands';

const brands = [
  { name: 'Northwind', logo: <NorthwindMark /> },
  { name: 'Prisma', logo: <PrismaMark /> }
];

<TrustedBrands
  logos={brands}
  title="Trusted by teams at"
  variant="marquee"
  tone="muted"
  speed={28}
  pauseOnHover
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
