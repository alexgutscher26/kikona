import { useMemo } from 'react';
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
import PreviewInput from '../../components/common/Preview/PreviewInput';

import CopyButton from '../../content/Micro/CopyButton/CopyButton';
import { copyButton } from '../../constants/code/Micro/copyButtonCode';

const INVITE = 'https://kinora.dev/invite/8f2c';

const DEFAULT_PROPS = {
  label: 'Copy invite link',
  copiedLabel: 'Copied to clipboard',
  resetDelay: 1600,
  size: 'md',
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const CopyButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { label, copiedLabel, resetDelay, size, disabled } = props;

  const dark = useColorModeValue(false, true);
  const panel = useColorModeValue('#f7f7f5', '#121214');
  const muted = useColorModeValue('#71717a', '#a1a1aa');

  const propData = useMemo(
    () => [
      { name: 'value', type: 'string', default: '-', description: 'The text written to the clipboard.' },
      { name: 'label', type: 'string', default: '"Copy link"', description: 'The resting button label.' },
      {
        name: 'copiedLabel',
        type: 'string',
        default: '"Copied"',
        description: 'The confirmation label, also announced by the live region.'
      },
      {
        name: 'resetDelay',
        type: 'number',
        default: '1600',
        description: 'Milliseconds before the button settles back to its resting state.'
      },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: '38, 44 or 52 pixels tall with matching type, icon and padding.'
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Dims the button and ignores clicks.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Inverts the button for dark surfaces. The copied state stays green.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the wrapper.' },
      { name: 'buttonClassName', type: 'string', default: '""', description: 'Extra classes for the button.' },
      { name: 'labelClassName', type: 'string', default: '""', description: 'Extra classes for the label stack.' },
      {
        name: 'onCopy',
        type: '(value: string) => void',
        default: '-',
        description: 'Called after the text has been written successfully.'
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
            h={420}
            overflow="hidden"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap="18px"
            bg={panel}
            px={6}
          >
            <CopyButton
              value={INVITE}
              label={label}
              copiedLabel={copiedLabel}
              resetDelay={resetDelay}
              size={size}
              disabled={disabled}
              dark={dark}
            />
            <Box
              as="code"
              maxW="100%"
              overflow="hidden"
              color={muted}
              fontSize="12px"
              fontFamily="var(--font-geist-mono), monospace"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
            >
              {INVITE}
            </Box>
          </Box>

          <Customize>
            <PreviewInput title="Label" value={label} maxLength={22} onChange={value => updateProp('label', value)} />
            <PreviewInput
              title="Copied Label"
              value={copiedLabel}
              maxLength={24}
              onChange={value => updateProp('copiedLabel', value)}
            />
            <PreviewSlider
              title="Reset Delay"
              min={600}
              max={3000}
              step={100}
              value={resetDelay}
              valueUnit="ms"
              onChange={value => updateProp('resetDelay', value)}
            />
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={value => updateProp('size', value)}
              width={120}
            />
            <PreviewSwitch title="Disabled" isChecked={disabled} onChange={value => updateProp('disabled', value)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['motion']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={copyButton} componentName="CopyButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default CopyButtonDemo;
