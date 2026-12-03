import { useMemo, useState } from 'react';
import { Box } from '@chakra-ui/react';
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
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import MorphButton from '../../content/Buttons/MorphButton/MorphButton';
import { morphButton } from '../../constants/code/Buttons/morphButtonCode';

const DEFAULT_PROPS = {
  size: 'md',
  radius: 999,
  background: '#111118',
  textColor: '#f8fafc',
  accentColor: '#8b5cf6',
  loadingDuration: 1600,
  successHold: 1200,
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const MorphButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, radius, background, textColor, accentColor, loadingDuration, successHold, disabled } = props;
  const [actions, setActions] = useState(0);

  const renderedBackground = useColorModeValue(
    background === DEFAULT_PROPS.background ? '#f4f4f5' : background,
    background
  );
  const renderedText = useColorModeValue(textColor === DEFAULT_PROPS.textColor ? '#18181b' : textColor, textColor);
  const renderedAccent = useColorModeValue(
    accentColor === DEFAULT_PROPS.accentColor ? '#7c3aed' : accentColor,
    accentColor
  );

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '"Generate"', description: 'Label in the idle state.' },
      { name: 'loadingLabel', type: 'ReactNode', default: '"Working"', description: 'Label while the spinner runs.' },
      { name: 'successLabel', type: 'ReactNode', default: '"Done"', description: 'Label with the drawn tick.' },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: 'Height and font size preset.'
      },
      { name: 'radius', type: 'number', default: '999', description: 'Corner radius in pixels.' },
      { name: 'background', type: 'string', default: '"#111118"', description: 'Button body colour.' },
      { name: 'textColor', type: 'string', default: '"#f8fafc"', description: 'Label colour.' },
      {
        name: 'accentColor',
        type: 'string',
        default: '"#8b5cf6"',
        description: 'Spinner, tick, loading ring, success tint and focus ring.'
      },
      {
        name: 'loadingDuration',
        type: 'number',
        default: '1600',
        description: 'Milliseconds the loading state lasts before success.'
      },
      {
        name: 'successHold',
        type: 'number',
        default: '1200',
        description: 'Milliseconds the success state stays before returning to idle.'
      },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the button and ignores input.' },
      {
        name: 'onAction',
        type: '() => void',
        default: '-',
        description: 'Called once when loading completes, as the success state begins.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the button.' }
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
            h={400}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap="20px"
          >
            <MorphButton
              size={size}
              radius={radius}
              background={renderedBackground}
              textColor={renderedText}
              accentColor={renderedAccent}
              loadingDuration={loadingDuration}
              successHold={successHold}
              disabled={disabled}
              onAction={() => setActions(count => count + 1)}
            >
              Generate
            </MorphButton>
            <Box fontSize="12px" letterSpacing="0.02em" color="var(--text-muted)" aria-live="polite">
              {actions ? `${actions} action${actions === 1 ? '' : 's'} completed` : 'Click to run the full cycle'}
            </Box>
          </Box>

          <Customize>
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={val => updateProp('size', val)}
              width={140}
            />
            <PreviewSlider
              title="Radius"
              min={0}
              max={40}
              step={1}
              value={radius}
              valueUnit="px"
              onChange={val => updateProp('radius', val)}
            />
            <PreviewColorPickerCustom
              title="Background"
              color={renderedBackground}
              onChange={val => updateProp('background', val)}
            />
            <PreviewColorPickerCustom
              title="Text"
              color={renderedText}
              onChange={val => updateProp('textColor', val)}
            />
            <PreviewColorPickerCustom
              title="Accent"
              color={renderedAccent}
              onChange={val => updateProp('accentColor', val)}
            />
            <PreviewSlider
              title="Loading"
              min={400}
              max={4000}
              step={100}
              value={loadingDuration}
              valueUnit="ms"
              onChange={val => updateProp('loadingDuration', val)}
            />
            <PreviewSlider
              title="Success Hold"
              min={400}
              max={4000}
              step={100}
              value={successHold}
              valueUnit="ms"
              onChange={val => updateProp('successHold', val)}
            />
            <PreviewSwitch title="Disabled" isChecked={disabled} onChange={val => updateProp('disabled', val)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={morphButton} componentName="MorphButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default MorphButtonDemo;
