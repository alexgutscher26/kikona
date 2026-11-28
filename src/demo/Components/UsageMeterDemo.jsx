import { useMemo, useState } from 'react';
import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import UsageMeter from '../../content/Components/UsageMeter/UsageMeter';
import { usageMeter } from '../../constants/code/Components/usageMeterCode';

const START = [
  { id: 'documents', label: 'Documents', value: 4.8 },
  { id: 'photos', label: 'Photos', value: 5.2 },
  { id: 'backups', label: 'Backups', value: 2.4 }
];

const DEFAULT_PROPS = {
  variant: 'segmented',
  showLegend: true,
  warnAt: 0.9
};

const VARIANT_OPTIONS = [
  { value: 'segmented', label: 'Segmented' },
  { value: 'gradient', label: 'Gradient' }
];

const LIMITS = [15, 50];

const propData = [
  {
    name: 'label',
    type: 'string',
    default: "'Workspace storage'",
    description: 'What the meter measures. Used as the accessible name of the group.'
  },
  {
    name: 'segments',
    type: '{ id: string; label: string; value: number; color?: string }[]',
    default: '[]',
    description: 'Used amounts in display order. Keep ids stable so the bar re-flows instead of rebuilding.'
  },
  {
    name: 'limit',
    type: 'number',
    default: '50',
    description: 'The allowance, in the same unit as the segments. Going past it draws the hatched overage.'
  },
  {
    name: 'unit',
    type: 'string',
    default: "'GB'",
    description: 'Unit printed after every number, such as GB or requests.'
  },
  {
    name: 'decimals',
    type: 'number',
    default: '1',
    description: 'Digits after the decimal point. Trailing zeros are dropped.'
  },
  {
    name: 'freeLabel',
    type: 'string',
    default: "'Free'",
    description: 'Legend label for the space that is still available.'
  },
  {
    name: 'overLabel',
    type: 'string',
    default: "'Over limit'",
    description: 'Legend label and status wording for the amount past the limit.'
  },
  {
    name: 'warnAt',
    type: 'number',
    default: '0.9',
    description: 'Share of the limit at which the status switches to Almost full.'
  },
  {
    name: 'variant',
    type: "'segmented' | 'gradient'",
    default: "'segmented'",
    description: 'Each segment in its own colour, or one gradient pouring across the bar.'
  },
  {
    name: 'showLegend',
    type: 'boolean',
    default: 'true',
    description: 'Shows the interactive category legend under the bar.'
  },
  {
    name: 'theme',
    type: "'dark' | 'light'",
    default: "'dark'",
    description: 'Palette for the card, track, legend and status pill.'
  },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the root.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the root.' }
];

const UsageMeterDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { variant, showLegend, warnAt } = props;
  const [segments, setSegments] = useState(START);
  const [limit, setLimit] = useState(15);
  const [pulse, setPulse] = useState(0);

  const dark = useColorModeValue(false, true);
  const canvas = useColorModeValue('#f4f2ee', '#0b0b0f');
  const card = useColorModeValue('#ffffff', 'rgba(22, 22, 27, 0.72)');
  const border = useColorModeValue('rgba(24, 24, 27, 0.09)', 'rgba(255, 255, 255, 0.08)');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const subtle = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.05)');
  const glow = useColorModeValue(
    'radial-gradient(620px 320px at 50% 4%, rgba(99, 102, 241, 0.14), transparent 72%)',
    'radial-gradient(620px 320px at 50% 4%, rgba(129, 140, 248, 0.2), transparent 72%)'
  );

  const used = useMemo(() => segments.reduce((total, segment) => total + segment.value, 0), [segments]);

  const addFiles = () => {
    setSegments(current =>
      current.map((segment, index) =>
        index === pulse % current.length ? { ...segment, value: Number((segment.value + 1.4).toFixed(1)) } : segment
      )
    );
    setPulse(value => value + 1);
  };

  const reset = () => {
    setSegments(START);
    setPulse(0);
  };

  const optionStyle = active => ({
    padding: '5px 10px',
    borderRadius: '8px',
    border: `1px solid ${active ? border : 'transparent'}`,
    background: active ? subtle : 'transparent',
    color: active ? ink : muted,
    fontSize: '11.5px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'color 0.15s ease, background 0.15s ease'
  });

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            position="relative"
            className="demo-container"
            minH={{ base: 620, md: 640 }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={{ base: 4, md: 8 }}
            py={12}
            overflow="hidden"
            bg={canvas}
            backgroundImage={glow}
          >
            <Box w="100%" maxW="400px">
              <Box display="flex" alignItems="center" justifyContent="space-between" gap="10px" mb="8px" px="2px">
                <Box as="p" m={0} color={muted} fontSize="11.5px" fontWeight={600} letterSpacing="0.02em">
                  Billing · Storage
                </Box>
                <Box
                  display="inline-flex"
                  alignItems="center"
                  gap="2px"
                  p="2px"
                  borderRadius="10px"
                  bg={card}
                  border="1px solid"
                  borderColor={border}
                >
                  {LIMITS.map(option => (
                    <Box
                      as="button"
                      key={option}
                      type="button"
                      onClick={() => setLimit(option)}
                      aria-pressed={limit === option}
                      style={optionStyle(limit === option)}
                    >
                      {option} GB
                    </Box>
                  ))}
                </Box>
              </Box>

              <UsageMeter
                label="Workspace storage"
                segments={segments}
                limit={limit}
                unit="GB"
                decimals={1}
                warnAt={warnAt}
                variant={variant}
                showLegend={showLegend}
                theme={dark ? 'dark' : 'light'}
              />

              <Box display="flex" alignItems="center" justifyContent="space-between" gap="10px" mt="12px" px="2px">
                <Box as="p" m={0} color={muted} fontSize="11.5px">
                  {used.toFixed(1)} GB used · {Math.max(0, limit - used).toFixed(1)} GB left
                </Box>
                <Box display="flex" alignItems="center" gap="6px">
                  <Box
                    as="button"
                    type="button"
                    onClick={addFiles}
                    px="11px"
                    h="30px"
                    borderRadius="8px"
                    border="1px solid"
                    borderColor={border}
                    bg={card}
                    color={ink}
                    fontSize="11.5px"
                    fontWeight={600}
                    cursor="pointer"
                    transition="border-color 0.15s ease, background 0.15s ease"
                    _hover={{ borderColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(24,24,27,0.2)' }}
                  >
                    Add files
                  </Box>
                  <Box
                    as="button"
                    type="button"
                    onClick={reset}
                    px="10px"
                    h="30px"
                    borderRadius="8px"
                    border="1px solid transparent"
                    bg="transparent"
                    color={muted}
                    fontSize="11.5px"
                    fontWeight={600}
                    cursor="pointer"
                    _hover={{ color: ink }}
                  >
                    Reset
                  </Box>
                </Box>
              </Box>

              <Box as="p" m={0} mt="10px" px="2px" color={muted} fontSize="11px">
                Hover a category to isolate it, or click and use the arrow keys to pin it.
              </Box>
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Variant"
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={value => updateProp('variant', value)}
            />
            <PreviewSlider
              title="Warn at %"
              min={50}
              max={100}
              step={5}
              value={Math.round(warnAt * 100)}
              onChange={value => updateProp('warnAt', value / 100)}
            />
            <PreviewSwitch title="Legend" isChecked={showLegend} onChange={value => updateProp('showLegend', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={usageMeter} componentName="UsageMeter" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default UsageMeterDemo;
