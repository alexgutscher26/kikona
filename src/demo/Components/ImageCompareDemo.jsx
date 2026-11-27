import { useMemo, useState } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import CodeExample from '../../components/code/CodeExample';
import Dependencies from '../../components/code/Dependencies';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import ImageCompare from '../../content/Components/ImageCompare/ImageCompare';
import { imageCompare } from '../../constants/code/Components/imageCompareCode';

const MODE_OPTIONS = [
  { value: 'hover', label: 'Hover' },
  { value: 'drag', label: 'Drag' }
];

const DEFAULT_PROPS = {
  initial: 50,
  mode: 'hover',
  showHandle: true,
  autoPlay: false,
  duration: 5
};

const ImageCompareDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { initial, mode, showHandle, autoPlay, duration } = props;
  const [position, setPosition] = useState(initial);

  const dark = useColorModeValue(false, true);
  const panel = useColorModeValue('#f7f7f5', '#121214');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const ink = useColorModeValue('#18181b', '#f4f4f5');

  const propData = useMemo(
    () => [
      {
        name: 'beforeSrc',
        type: 'string',
        default: "''",
        description: 'Image that fills the frame and shows on the left of the divider.'
      },
      {
        name: 'afterSrc',
        type: 'string',
        default: "''",
        description: 'Image revealed on the right of the divider as it moves.'
      },
      { name: 'beforeLabel', type: 'string', default: "'Before'", description: 'Chip in the top-left corner.' },
      { name: 'afterLabel', type: 'string', default: "'After'", description: 'Chip in the top-right corner.' },
      {
        name: 'initial',
        type: 'number',
        default: '50',
        description: 'Starting divider position, from 0 to 100 percent.'
      },
      {
        name: 'mode',
        type: "'hover' | 'drag'",
        default: "'hover'",
        description: 'Hover follows the pointer across the image. Drag only moves while the pointer is held.'
      },
      {
        name: 'showHandle',
        type: 'boolean',
        default: 'true',
        description: 'Shows the round knob on the divider. The slider stays keyboard accessible when hidden.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'false',
        description: 'Sweeps the divider back and forth on its own until someone interacts.'
      },
      {
        name: 'duration',
        type: 'number',
        default: '5',
        description: 'Seconds for one autoplay sweep from edge to edge.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Dark handle and label surfaces. Set it from your theme provider.'
      },
      {
        name: 'label',
        type: 'string',
        default: "'Image comparison'",
        description: 'Accessible name for the group and the slider handle.'
      },
      {
        name: 'onChange',
        type: '(value: number) => void',
        default: '-',
        description: 'Called with the new percentage on every user interaction.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra class names for the frame.' },
      {
        name: 'beforeClassName',
        type: 'string',
        default: "''",
        description: 'Extra class names for the before image.'
      },
      {
        name: 'afterClassName',
        type: 'string',
        default: "''",
        description: 'Extra class names for the after image.'
      }
    ],
    []
  );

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
            h={560}
            overflow="hidden"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bg={panel}
            color={ink}
            px={6}
          >
            <Box w="100%" maxW="640px">
              <ImageCompare
                beforeSrc="/assets/demo/day-landscape.webp"
                afterSrc="/assets/demo/night-landscape.webp"
                beforeLabel="Day"
                afterLabel="Night"
                initial={initial}
                mode={mode}
                showHandle={showHandle}
                autoPlay={autoPlay}
                duration={duration}
                dark={dark}
                onChange={value => setPosition(Math.round(value))}
              />
              <Flex justify="space-between" align="center" mt="14px">
                <Text m={0} fontSize="12px" color={muted}>
                  {mode === 'hover' ? 'Move across the image to compare' : 'Drag the handle to compare'}
                </Text>
                <Text m={0} fontSize="12px" fontWeight={600} color={ink} fontVariantNumeric="tabular-nums">
                  {position}%
                </Text>
              </Flex>
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Mode"
              options={MODE_OPTIONS}
              value={mode}
              onChange={value => updateProp('mode', value)}
            />
            <PreviewSlider
              title="Initial"
              min={0}
              max={100}
              step={5}
              value={initial}
              valueUnit="%"
              onChange={value => {
                updateProp('initial', value);
                setPosition(value);
              }}
            />
            <PreviewSlider
              title="Autoplay Speed"
              min={1}
              max={10}
              step={0.5}
              value={duration}
              valueUnit="s"
              isDisabled={!autoPlay}
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSwitch title="Autoplay" isChecked={autoPlay} onChange={value => updateProp('autoPlay', value)} />
            <PreviewSwitch title="Handle" isChecked={showHandle} onChange={value => updateProp('showHandle', value)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['motion']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={imageCompare} componentName="ImageCompare" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default ImageCompareDemo;
