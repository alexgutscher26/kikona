import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PricingTable from '../../content/Pricing/PricingTable/PricingTable';
import { pricingTable } from '../../constants/code/Pricing/pricingTableCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingTable';

const DEFAULT_PROPS = {
  preset: 'saas',
  ...LOOK,
  plans: presetProps('saas').plans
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
      'One entry per column: { name, price, period, featured, features }. The body rows are the union of every plan features list, so a plan shows a check where it owns a row.'
  },
  { name: 'currency', type: 'string', default: '"$"', description: 'Currency symbol printed before each price.' },
  { name: 'ctaLabel', type: 'string', default: '"Choose plan"', description: 'Label on every plan button.' },
  {
    name: 'accent',
    type: 'string',
    default: '"#8b5cf6"',
    description: 'Any CSS colour: the highlighted column, checks and button glow.'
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
    description: 'Called with the full plan object when a button is pressed.'
  },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingTableDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, plans, currency, ctaLabel, accent, theme } = props;

  const applyPreset = value => {
    updateProps({ ...defaultProps, ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingTable, []);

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
            minH={660}
            overflow="hidden"
            borderRadius="2xl"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1c2029 0%, #0e1015 70%)' }}
          >
            <RefreshButton onClick={forceRerender} />
            <Box minH={660} display="flex" alignItems="center" justifyContent="center" p={{ base: 4, md: 8 }}>
              <PricingTable
                key={key}
                plans={plans}
                currency={currency}
                ctaLabel={ctaLabel}
                accent={accent}
                theme={theme}
              />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewInput
              title="Button"
              value={ctaLabel}
              placeholder="Choose plan"
              maxLength={24}
              onChange={value => updateProp('ctaLabel', value)}
            />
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
          <CodeExample codeObject={codeBlock} componentName="PricingTable" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingTableDemo;
