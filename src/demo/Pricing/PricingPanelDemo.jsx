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

import PricingPanel from '../../content/Pricing/PricingPanel/PricingPanel';
import { pricingPanel } from '../../constants/code/Pricing/pricingPanelCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingPanel';

const DEFAULT_PROPS = {
  preset: 'pro',
  ...LOOK
};

const ACCENT_OPTIONS = [
  { value: '#38bdf8', label: 'Sky' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#34d399', label: 'Emerald' },
  { value: '#fb923c', label: 'Amber' }
];

const THEME_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const propData = [
  { name: 'plan', type: 'string', default: '"Pro"', description: 'Plan name in the card header.' },
  {
    name: 'description',
    type: 'string',
    default: '"A single plan built for businesses of all sizes, with no locked functionality or complicated tiers."',
    description: 'Sentence under the toggle.'
  },
  { name: 'monthlyLabel', type: 'string', default: '"Monthly"', description: 'Label of the monthly option.' },
  { name: 'yearlyLabel', type: 'string', default: '"Yearly"', description: 'Label of the yearly option.' },
  {
    name: 'yearlyNote',
    type: 'string',
    default: '"2 months free"',
    description: 'Note shown under the toggle while yearly is on.'
  },
  {
    name: 'initialPeriod',
    type: '"monthly" | "yearly"',
    default: '"monthly"',
    description: 'Option selected on mount.'
  },
  { name: 'usageLabel', type: 'string', default: '"pageviews"', description: 'Noun above the usage slider.' },
  { name: 'usageMax', type: 'number', default: '20000000', description: 'Highest value the slider can reach.' },
  { name: 'usageDefault', type: 'number', default: '2000000', description: 'Value the slider starts on.' },
  {
    name: 'usageContact',
    type: 'string',
    default: '"Contact us"',
    description: 'Label shown next to the value at the maximum.'
  },
  {
    name: 'features',
    type: 'Array<{ label, icon }>',
    default: '8 features',
    description: 'Feature rows, two per line. Icons: retention, api, revenue, block, profiles, sites, support, bot.'
  },
  {
    name: 'ctaLabel',
    type: 'string',
    default: '"Start your free 7-day trial"',
    description: 'Label of the plan button.'
  },
  {
    name: 'addon',
    type: '{ title, description, note, price, features } | null',
    default: 'done-for-you',
    description: 'Content of the second card. Pass null to hide it.'
  },
  { name: 'accent', type: 'string', default: '"#38bdf8"', description: 'Any CSS colour: toggle, slider and buttons.' },
  {
    name: 'theme',
    type: '"auto" | "dark" | "light"',
    default: '"auto"',
    description: 'Follows the page theme, or forces one of the two palettes.'
  },
  {
    name: 'onPeriodChange',
    type: '(period) => void',
    default: '-',
    description: 'Called with "monthly" or "yearly" when the toggle changes.'
  },
  {
    name: 'onUsageChange',
    type: '(value) => void',
    default: '-',
    description: 'Called with the new value while the usage slider moves.'
  },
  { name: 'onPrimary', type: '() => void', default: '-', description: 'Called when the plan button is pressed.' },
  { name: 'onAddon', type: '() => void', default: '-', description: 'Called when the add-on button is pressed.' },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingPanelDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, ...settings } = props;

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingPanel, []);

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
            minH={680}
            overflow="hidden"
            borderRadius="2xl"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1c2029 0%, #0e1015 70%)' }}
          >
            <RefreshButton onClick={forceRerender} />
            <Box minH={680} display="flex" alignItems="center" justifyContent="center" p={8}>
              <PricingPanel
                key={key}
                plan={settings.plan}
                description={settings.description}
                yearlyNote={settings.yearlyNote}
                usageLabel={settings.usageLabel}
                usageDefault={settings.usageDefault}
                usageMax={settings.usageMax}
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
            <PreviewInput
              title="Usage Label"
              value={settings.usageLabel}
              placeholder="pageviews"
              maxLength={16}
              onChange={value => updateProp('usageLabel', value)}
            />
            <PreviewInput
              title="Yearly Note"
              value={settings.yearlyNote}
              placeholder="2 months free"
              maxLength={24}
              onChange={value => updateProp('yearlyNote', value)}
            />
            <PreviewSlider
              title="Usage Start"
              min={0}
              max={20000000}
              step={500000}
              value={settings.usageDefault}
              onChange={value => updateProp('usageDefault', value)}
            />
            <PreviewSlider
              title="Usage Max"
              min={1000000}
              max={50000000}
              step={1000000}
              value={settings.usageMax}
              onChange={value => updateProp('usageMax', value)}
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
          <CodeExample codeObject={codeBlock} componentName="PricingPanel" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingPanelDemo;
