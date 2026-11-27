import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import IconDock from '../../content/Components/IconDock/IconDock';
import { iconDock } from '../../constants/code/Components/iconDockCode';

const DEFAULT_PROPS = {
  labels: false,
  activeId: 'editor',
  size: 60,
  showTooltips: true
};

const IconDockDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { labels, activeId, size, showTooltips } = props;

  const propData = useMemo(
    () => [
      {
        name: 'items',
        type: 'IconDockItem[]',
        default: 'nine tool entries',
        description: 'Entries of the dock: id, label, optional icon key, colour and a leading divider flag.'
      },
      {
        name: 'labels',
        type: 'boolean',
        default: 'false',
        description: 'Shows the label next to each icon and turns the dock into a pill navigation.'
      },
      {
        name: 'activeId',
        type: 'string',
        default: '""',
        description: 'Id of the selected entry. It stays lit while its neighbours sit back.'
      },
      {
        name: 'size',
        type: 'number',
        default: '60',
        description: 'Edge length of an icon tile in pixels; the icon scales with it. Labels mode ignores it.'
      },
      {
        name: 'showTooltips',
        type: 'boolean',
        default: 'true',
        description: 'Adds the native tooltip with the entry label to icon-only tiles.'
      },
      {
        name: 'onSelect',
        type: '(item: IconDockItem) => void',
        default: '-',
        description: 'Called with the clicked entry.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the dock container.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the dock container.' }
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
            className="demo-container"
            h={{ base: 300, md: 340 }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={4}
            py={8}
          >
            <IconDock
              labels={labels}
              activeId={activeId}
              size={size}
              showTooltips={showTooltips}
              onSelect={item => updateProp('activeId', item.id)}
            />
          </Box>

          <Customize>
            <PreviewSlider
              title="Tile Size"
              min={44}
              max={80}
              step={2}
              value={size}
              valueUnit="px"
              onChange={val => updateProp('size', val)}
            />
            <PreviewSwitch title="Labels" isChecked={labels} onChange={val => updateProp('labels', val)} />
            <PreviewSwitch
              title="Tooltips"
              isChecked={showTooltips}
              onChange={val => updateProp('showTooltips', val)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={iconDock} componentName="IconDock" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default IconDockDemo;
