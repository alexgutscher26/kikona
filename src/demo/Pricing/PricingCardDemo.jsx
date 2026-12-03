import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PricingCard from '../../content/Pricing/PricingCard/PricingCard';
import { pricingCard } from '../../constants/code/Pricing/pricingCardCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingCard';

const DEFAULT_PROPS = {
  preset: 'classic',
  ...LOOK
};

const PERIOD_OPTIONS = [
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
  { value: 'one-time', label: 'One-time' }
];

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
  { name: 'plan', type: 'string', default: '"Pro"', description: 'Plan name shown above the price.' },
  { name: 'price', type: 'number', default: '24', description: 'Amount charged for the billing period.' },
  { name: 'currency', type: 'string', default: '"$"', description: 'Currency symbol printed before the amount.' },
  { name: 'period', type: 'string', default: '"month"', description: 'Billing period printed after the amount.' },
  {
    name: 'description',
    type: 'string',
    default: '"For teams that ship every week and need room to grow."',
    description: 'One line under the plan name.'
  },
  {
    name: 'features',
    type: 'string[]',
    default: '["Unlimited projects", "Custom domains", "Priority support"]',
    description: 'Checklist rendered below the button.'
  },
  { name: 'ctaLabel', type: 'string', default: '"Start free trial"', description: 'Primary button label.' },
  {
    name: 'badge',
    type: 'string',
    default: '"Most popular"',
    description: 'Pill in the top right; pass an empty string to hide it.'
  },
  {
    name: 'featured',
    type: 'boolean',
    default: 'false',
    description: 'Removes the badge and adds an accent ring and glow for the recommended plan.'
  },
  {
    name: 'accent',
    type: 'string',
    default: '"#8b5cf6"',
    description: 'Any CSS colour: button, ring, checks and the top glow.'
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
    description: 'Called with { plan, price, period } when the button is pressed.'
  },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingCardDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, ...settings } = props;

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingCard, []);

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
            minH={620}
            overflow="hidden"
            borderRadius="2xl"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1c2029 0%, #0e1015 70%)' }}
          >
            <RefreshButton onClick={forceRerender} />
            <Box minH={620} display="flex" alignItems="center" justifyContent="center" p={8}>
              <PricingCard
                key={key}
                plan={settings.plan}
                price={settings.price}
                currency={settings.currency}
                period={settings.period}
                description={settings.description}
                features={settings.features}
                ctaLabel={settings.ctaLabel}
                badge={settings.badge}
                featured={settings.featured}
                accent={settings.accent}
                theme={settings.theme}
              />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewInput
              title="Plan"
              value={settings.plan}
              placeholder="Pro"
              maxLength={20}
              onChange={value => updateProp('plan', value)}
            />
            <PreviewSlider
              title="Price"
              min={0}
              max={200}
              step={1}
              value={settings.price}
              onChange={value => updateProp('price', value)}
            />
            <PreviewInput
              title="Badge"
              value={settings.badge}
              placeholder="Most popular"
              maxLength={22}
              onChange={value => updateProp('badge', value)}
            />
            <PreviewInput
              title="Button"
              value={settings.ctaLabel}
              placeholder="Start free trial"
              maxLength={24}
              onChange={value => updateProp('ctaLabel', value)}
            />
            <PreviewSelect
              title="Period"
              options={PERIOD_OPTIONS}
              value={settings.period}
              onChange={value => updateProp('period', value)}
            />
            <PreviewSelect
              title="Accent"
              options={ACCENT_OPTIONS}
              value={settings.accent}
              onChange={value => updateProp('accent', value)}
            />
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={value => updateProp('theme', value)}
            />
            <PreviewSwitch
              title="Featured"
              isChecked={settings.featured}
              onChange={value => updateProp('featured', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={codeBlock} componentName="PricingCard" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingCardDemo;
