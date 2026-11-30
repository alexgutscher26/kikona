import { Box } from '@chakra-ui/react';

import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import Customize from '../../components/common/Preview/Customize';
import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import Breadcrumbs from '../../content/Navigation/Breadcrumbs/Breadcrumbs';
import { breadcrumbs } from '../../constants/code/Navigation/breadcrumbsCode';

const DEFAULT_PROPS = {
  separator: 'chevron',
  variant: 'plain',
  size: 'md'
};

const HomeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
  </svg>
);

const TRAIL = [
  { label: 'Home', href: '#', icon: <HomeIcon /> },
  { label: 'Components', href: '#' },
  { label: 'Navigation', href: '#' },
  { label: 'Breadcrumbs' }
];

const SEPARATOR_OPTIONS = [
  { value: 'chevron', label: 'Chevron' },
  { value: 'slash', label: 'Slash' },
  { value: 'dot', label: 'Dot' },
  { value: 'arrow', label: 'Arrow' }
];

const VARIANT_OPTIONS = [
  { value: 'plain', label: 'Plain' },
  { value: 'pill', label: 'Chips' }
];

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const propData = [
  {
    name: 'items',
    type: '(string | BreadcrumbItem)[]',
    default: '[]',
    description:
      'The trail, first to last. Each entry is a label, or { label, href, icon }. The last entry is marked as the current page.'
  },
  {
    name: 'separator',
    type: "'chevron' | 'slash' | 'dot' | 'arrow'",
    default: "'chevron'",
    description: 'Mark drawn between the entries.'
  },
  {
    name: 'variant',
    type: "'plain' | 'pill'",
    default: "'plain'",
    description: 'Bare text, or a chip behind each entry.'
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'Text size, spacing and chip padding.'
  },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the nav element.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the nav element.' }
];

const BreadcrumbsDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { separator, variant, size } = props;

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
            h={{ base: 280, md: 340 }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={{ base: 5, md: 10 }}
            overflow="hidden"
          >
            <Breadcrumbs items={TRAIL} separator={separator} variant={variant} size={size} />
          </Box>

          <Customize>
            <PreviewSelect
              title="Separator"
              options={SEPARATOR_OPTIONS}
              value={separator}
              onChange={value => updateProp('separator', value)}
            />
            <PreviewSelect
              title="Variant"
              options={VARIANT_OPTIONS}
              value={variant}
              onChange={value => updateProp('variant', value)}
            />
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={value => updateProp('size', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={breadcrumbs} componentName="Breadcrumbs" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default BreadcrumbsDemo;
