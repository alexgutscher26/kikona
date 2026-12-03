import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import Dependencies from '../../components/code/Dependencies';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import ShareSheet from '../../content/Components/ShareSheet/ShareSheet';
import { shareSheet } from '../../constants/code/Components/shareSheetCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/ShareSheet';

const DEFAULT_PROPS = {
  preset: 'sheet',
  ...LOOK
};

const VARIANT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'message', label: 'Message' },
  { value: 'compact', label: 'Compact' }
];

const THEME_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const propData = [
  {
    name: 'url',
    type: 'string',
    default: '"https://kinora.dev/components/share-sheet"',
    description: 'The public http(s) link that gets shared, copied and encoded into the QR code.'
  },
  {
    name: 'title',
    type: 'string',
    default: '"Share this page"',
    description: 'Title used for the native share sheet and as the default message.'
  },
  {
    name: 'triggerLabel',
    type: 'string',
    default: '"Share"',
    description: 'Text on the button that opens the sheet.'
  },
  {
    name: 'variant',
    type: '"default" | "message" | "compact"',
    default: '"default"',
    description:
      'Sheet layout. "message" adds an optional message field above the destinations, "compact" turns the open sheet into a floating pill of icons.'
  },
  {
    name: 'theme',
    type: '"auto" | "dark" | "light"',
    default: '"auto"',
    description: 'Follows the page theme by default, or forces one of the two palettes.'
  },
  {
    name: 'initialOpen',
    type: 'boolean',
    default: 'false',
    description: 'Opens the sheet as soon as it mounts.'
  },
  {
    name: 'onShare',
    type: '(event) => void',
    default: '-',
    description: 'Called with the channel, URL and message whenever a share action starts.'
  },
  {
    name: 'className',
    type: 'string',
    default: '""',
    description: 'Extra class names for the root element.'
  },
  {
    name: 'style',
    type: 'CSSProperties',
    default: '{}',
    description: 'Inline styles for the root element.'
  }
];

const ShareSheetDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, ...settings } = props;

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const openKey = useMemo(() => `${key}-${settings.initialOpen}`, [key, settings.initialOpen]);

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
            <Box
              minH={560}
              display="flex"
              alignItems="center"
              justifyContent="center"
              textAlign="center"
              px={6}
              position="relative"
              zIndex={1}
            >
              <ShareSheet key={openKey} {...settings} />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewSelect
              title="Variant"
              options={VARIANT_OPTIONS}
              value={settings.variant}
              onChange={value => {
                updateProp('variant', value);
                forceRerender();
              }}
            />
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={value => updateProp('theme', value)}
            />
            <PreviewInput
              title="Link"
              value={settings.url}
              placeholder="https://your-site.example/story"
              maxLength={120}
              onChange={value => updateProp('url', value)}
            />
            <PreviewInput
              title="Title"
              value={settings.title}
              placeholder="Share this page"
              maxLength={60}
              onChange={value => updateProp('title', value)}
            />
            <PreviewInput
              title="Trigger Label"
              value={settings.triggerLabel}
              placeholder="Share"
              maxLength={18}
              onChange={value => updateProp('triggerLabel', value)}
            />
            <PreviewSwitch
              title="Open on Mount"
              isChecked={settings.initialOpen}
              onChange={value => {
                updateProp('initialOpen', value);
                forceRerender();
              }}
            />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['qrcode-generator']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={shareSheet} componentName="ShareSheet" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ShareSheetDemo;
