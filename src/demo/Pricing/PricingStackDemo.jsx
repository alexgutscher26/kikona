import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PricingStack from '../../content/Pricing/PricingStack/PricingStack';
import { pricingStack } from '../../constants/code/Pricing/pricingStackCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingStack';

const DEFAULT_PROPS = {
  preset: 'studio',
  ...LOOK,
  plans: presetProps('studio').plans
};

const ACCENT_OPTIONS = [
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#38bdf8', label: 'Sky' },
  { value: '#34d399', label: 'Emerald' },
  { value: '#fb923c', label: 'Amber' }
];

const THEME_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const propData = [
  {
    name: 'plans',
    type: 'Plan[]',
    default: '3 plans',
    description:
      'Cards in the deck, back to front: { name, price, period, featured, features }. The first three entries are used; the featured plan starts selected and sits in the middle.'
  },
  { name: 'currency', type: 'string', default: '"$"', description: 'Currency symbol printed before each price.' },
  {
    name: 'accent',
    type: 'string',
    default: '"#8b5cf6"',
    description: 'Any CSS colour: selected ring, check mark and feature bullets.'
  },
  {
    name: 'theme',
    type: '"auto" | "dark" | "light"',
    default: '"auto"',
    description: 'Follows the page theme, or forces one of the two palettes.'
  },
  {
    name: 'onSelect',
    type: '(plan) => void',
    default: '-',
    description: 'Called with the full plan object when a card is chosen.'
  },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingStackDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, plans, currency, accent, theme } = props;

  const applyPreset = value => {
    updateProps({ ...defaultProps, ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingStack, []);

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
      demoOnlyProps={['preset']}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            position="relative"
            className="demo-container"
            minH={560}
            overflow="hidden"
            borderRadius="2xl"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1c2029 0%, #0e1015 70%)' }}
          >
            <RefreshButton onClick={forceRerender} />
            <Box minH={560} display="flex" alignItems="center" justifyContent="center" p={8}>
              <PricingStack key={key} plans={plans} currency={currency} accent={accent} theme={theme} />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewSelect
              title="Accent"
              options={ACCENT_OPTIONS}
              value={accent}
              onChange={value => updateProp('accent', value)}
            />
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={theme}
              onChange={value => updateProp('theme', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={codeBlock} componentName="PricingStack" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingStackDemo;
