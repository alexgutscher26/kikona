import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PricingToggle from '../../content/Pricing/PricingToggle/PricingToggle';
import { pricingToggle } from '../../constants/code/Pricing/pricingToggleCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingToggle';

const DEFAULT_PROPS = {
  preset: 'monthly',
  ...LOOK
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
  { name: 'plan', type: 'string', default: '"Pro"', description: 'Plan name above the price.' },
  { name: 'monthlyPrice', type: 'number', default: '19', description: 'Price per month when billed monthly.' },
  { name: 'yearlyPrice', type: 'number', default: '15', description: 'Effective price per month when billed yearly.' },
  { name: 'currency', type: 'string', default: '"$"', description: 'Currency symbol printed before the amount.' },
  {
    name: 'savingLabel',
    type: 'string',
    default: '"Save 20%"',
    description: 'Pill that appears while the yearly period is active.'
  },
  {
    name: 'initialPeriod',
    type: '"monthly" | "yearly"',
    default: '"monthly"',
    description: 'Period the switch starts on.'
  },
  { name: 'accent', type: 'string', default: '"#8b5cf6"', description: 'Any CSS colour: thumb, pill and amount glow.' },
  {
    name: 'theme',
    type: '"auto" | "dark" | "light"',
    default: '"auto"',
    description: 'Follows the page theme, or forces one of the two palettes.'
  },
  {
    name: 'onChange',
    type: '(change) => void',
    default: '-',
    description: 'Called with { period, price } when the switch changes.'
  },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingToggleDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, ...settings } = props;

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingToggle, []);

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
              <PricingToggle
                key={`${key}-${settings.initialPeriod}`}
                plan={settings.plan}
                monthlyPrice={settings.monthlyPrice}
                yearlyPrice={settings.yearlyPrice}
                currency={settings.currency}
                savingLabel={settings.savingLabel}
                initialPeriod={settings.initialPeriod}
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
              title="Monthly"
              min={0}
              max={120}
              step={1}
              value={settings.monthlyPrice}
              onChange={value => updateProp('monthlyPrice', value)}
            />
            <PreviewSlider
              title="Yearly"
              min={0}
              max={120}
              step={1}
              value={settings.yearlyPrice}
              onChange={value => updateProp('yearlyPrice', value)}
            />
            <PreviewInput
              title="Saving Label"
              value={settings.savingLabel}
              placeholder="Save 20%"
              maxLength={18}
              onChange={value => updateProp('savingLabel', value)}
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
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={codeBlock} componentName="PricingToggle" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingToggleDemo;
