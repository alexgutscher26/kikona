import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import QuoteSwitch from '../../content/Micro/QuoteSwitch/QuoteSwitch';
import { quoteSwitch } from '../../constants/code/Micro/quoteSwitchCode';

const DEFAULT_PROPS = {
  language: 'EN',
  fontSize: 26,
  authorSize: 15,
  labelSize: 12,
  duration: 320,
  color: '#ededed'
};

const LANGUAGE_OPTIONS = [
  { value: 'EN', label: 'English' },
  { value: 'HI', label: 'Hindi' },
  { value: 'JA', label: 'Japanese' },
  { value: 'ES', label: 'Spanish' }
];

const QuoteSwitchDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { language, fontSize, authorSize, labelSize, duration, color } = props;

  const ink = useColorModeValue(color === DEFAULT_PROPS.color ? '#18181b' : color, color);
  const panel = useColorModeValue('#f6f6f4', '#161616');

  const propData = useMemo(
    () => [
      {
        name: 'languages',
        type: 'QuoteLanguage[]',
        default: 'built-in EN, HI, JA, ES',
        description: 'The languages the rail offers. Each one carries its own quote and author.'
      },
      {
        name: 'defaultCode',
        type: 'string',
        default: '"EN"',
        description: 'The language shown before anyone touches the rail.'
      },
      {
        name: 'code',
        type: 'string',
        default: 'undefined',
        description: 'Controlled language code. Leave it out to let the component keep its own state.'
      },
      {
        name: 'onCodeChange',
        type: '(code: string) => void',
        default: '-',
        description: 'Called with the chosen code, whether the rail or a controlled parent drives it.'
      },
      {
        name: 'fontSize',
        type: 'number',
        default: '24',
        description: 'Quote size in px. The rest of the block scales with it.'
      },
      { name: 'authorSize', type: 'number', default: '14', description: 'Attribution size in px.' },
      { name: 'labelSize', type: 'number', default: '12', description: 'Size of the language labels in the rail.' },
      {
        name: 'duration',
        type: 'number',
        default: '320',
        description: 'Crossfade of the quote and glide of the rail, in ms. 0 switches instantly.'
      },
      {
        name: 'color',
        type: 'string',
        default: '"currentColor"',
        description: 'Ink for the quote and rail. Surfaces are mixed from it, so one colour works in both themes.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the root.' }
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
            alignItems="center"
            justifyContent="center"
            bg={panel}
            px={6}
          >
            <QuoteSwitch
              code={language}
              onCodeChange={value => updateProp('language', value)}
              fontSize={fontSize}
              authorSize={authorSize}
              labelSize={labelSize}
              duration={duration}
              color={ink}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Language"
              options={LANGUAGE_OPTIONS}
              value={language}
              onChange={value => updateProp('language', value)}
              width={130}
            />
            <PreviewSlider
              title="Quote Size"
              min={16}
              max={42}
              step={1}
              value={fontSize}
              valueUnit="px"
              onChange={value => updateProp('fontSize', value)}
            />
            <PreviewSlider
              title="Author Size"
              min={12}
              max={20}
              step={1}
              value={authorSize}
              valueUnit="px"
              onChange={value => updateProp('authorSize', value)}
            />
            <PreviewSlider
              title="Label Size"
              min={10}
              max={16}
              step={1}
              value={labelSize}
              valueUnit="px"
              onChange={value => updateProp('labelSize', value)}
            />
            <PreviewSlider
              title="Duration"
              min={0}
              max={800}
              step={10}
              value={duration}
              valueUnit="ms"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewColorPickerCustom title="Ink" color={ink} onChange={value => updateProp('color', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={quoteSwitch} componentName="QuoteSwitch" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default QuoteSwitchDemo;
