import code from '@content/Micro/QuoteSwitch/QuoteSwitch.jsx?raw';
import css from '@content/Micro/QuoteSwitch/QuoteSwitch.css?raw';
import tailwind from '@tailwind/Micro/QuoteSwitch/QuoteSwitch.jsx?raw';
import tsCode from '@ts-default/Micro/QuoteSwitch/QuoteSwitch.tsx?raw';
import tsTailwind from '@ts-tailwind/Micro/QuoteSwitch/QuoteSwitch.tsx?raw';

export const quoteSwitch = {
  dependencies: `react`,
  usage: `import QuoteSwitch from './QuoteSwitch';

<QuoteSwitch
  defaultCode="EN"
  fontSize={24}
  authorSize={14}
  labelSize={12}
  duration={320}
  color="currentColor"
/>

<QuoteSwitch
  languages={[
    { code: 'EN', label: 'EN', quote: '“It always seems impossible until it’s done.”', author: 'Nelson Mandela' },
    { code: 'ES', label: 'ES', quote: '«Siempre parece imposible hasta que se hace.»', author: 'Nelson Mandela' }
  ]}
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
