import code from '@content/Animations/PointerHighlight/PointerHighlight.jsx?raw';
import css from '@content/Animations/PointerHighlight/PointerHighlight.css?raw';
import tailwind from '@tailwind/Animations/PointerHighlight/PointerHighlight.jsx?raw';
import tsCode from '@ts-default/Animations/PointerHighlight/PointerHighlight.tsx?raw';
import tsTailwind from '@ts-tailwind/Animations/PointerHighlight/PointerHighlight.tsx?raw';

export const pointerHighlight = {
  usage: `import PointerHighlight from './PointerHighlight';

<p>
  Feedback that lands on the{' '}
  <PointerHighlight color="#6366f1" pointerColor="#6366f1" radius={10} duration={900}>
    exact pixel
  </PointerHighlight>
</p>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
