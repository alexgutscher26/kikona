import { useRef, useState } from 'react';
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

import RichTextEditor from '../../content/Components/RichTextEditor/RichTextEditor';
import { richTextEditor } from '../../constants/code/Components/richTextEditorCode';

const INITIAL = [
  '# Release notes',
  '',
  'Search got **much** faster, and the new _dark_ theme is on by default.',
  '',
  '## Highlights',
  '',
  '- Search every project in one pass',
  '- Saved filters that sync between devices',
  '',
  '> Draft — share with the team before Friday.',
  '',
  '```',
  'npm run release',
  '```',
  '',
  'Full changelog lives in the [docs](https://kinora.dev/docs).'
].join('\n');

const DEFAULT_PROPS = {
  variant: 'framed',
  minHeight: 240,
  readOnly: false
};

const VARIANT_OPTIONS = [
  { value: 'framed', label: 'Framed' },
  { value: 'plain', label: 'Plain' }
];

const propData = [
  {
    name: 'value',
    type: 'string',
    default: '—',
    description:
      'Controlled HTML. The editor only rewrites its content when this differs from the last HTML it emitted.'
  },
  {
    name: 'defaultValue',
    type: 'string',
    default: '—',
    description: 'Initial HTML when uncontrolled. Cleaned on load so only supported tags and safe links survive.'
  },
  {
    name: 'defaultMarkdown',
    type: 'string',
    default: '—',
    description: 'Initial content as Markdown, used when no HTML value or defaultValue is given.'
  },
  {
    name: 'onChange',
    type: '(value: RichTextValue) => void',
    default: '—',
    description: 'Called after every edit with { html, markdown, text, empty }, all clean.'
  },
  {
    name: 'onHistoryChange',
    type: '(state: RichTextHistory) => void',
    default: '—',
    description: 'Reports whether undo and redo are available, for your own toolbar.'
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'Start writing'",
    description: 'Hint shown while the editor is empty.'
  },
  {
    name: 'blockHint',
    type: 'string',
    default: "'Type / for blocks'",
    description: 'Hint shown in the corner of an empty, focused editor.'
  },
  {
    name: 'readOnly',
    type: 'boolean',
    default: 'false',
    description: 'Turns off editing, the floating toolbar, the slash menu and shortcuts.'
  },
  {
    name: 'autoFocus',
    type: 'boolean',
    default: 'false',
    description: 'Focuses the editor on mount with the caret at the end.'
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'Editor'",
    description: 'Accessible name of the editing surface.'
  },
  {
    name: 'variant',
    type: "'framed' | 'plain'",
    default: "'framed'",
    description: 'A bordered card, or bare text that sits on your own surface.'
  },
  {
    name: 'minHeight',
    type: 'number',
    default: '220',
    description: 'Smallest height of the editing surface, in pixels.'
  },
  {
    name: 'theme',
    type: "'dark' | 'light'",
    default: "'dark'",
    description: 'Palette for the text, toolbar, slash menu and code blocks.'
  },
  { name: 'className', type: 'string', default: "''", description: 'Extra classes for the root.' },
  { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the root.' }
];

const RichTextEditorDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { variant, minHeight, readOnly } = props;
  const editorRef = useRef(null);
  const [doc, setDoc] = useState(null);
  const [view, setView] = useState('markdown');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState({ canUndo: false, canRedo: false });

  const dark = useColorModeValue(false, true);
  const canvas = useColorModeValue('#f4f2ee', '#0b0b0f');
  const card = useColorModeValue('#ffffff', 'rgba(22, 22, 27, 0.74)');
  const border = useColorModeValue('rgba(24, 24, 27, 0.09)', 'rgba(255, 255, 255, 0.08)');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const subtle = useColorModeValue('rgba(24, 24, 27, 0.04)', 'rgba(255, 255, 255, 0.05)');
  const glow = useColorModeValue(
    'radial-gradient(720px 340px at 50% 2%, rgba(124, 58, 237, 0.12), transparent 72%)',
    'radial-gradient(720px 340px at 50% 2%, rgba(167, 139, 250, 0.18), transparent 72%)'
  );

  const words = doc?.text ? doc.text.split(/\s+/).filter(Boolean).length : 0;
  const output = (view === 'markdown' ? doc?.markdown : doc?.html) || '';

  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const historyButton = (label, disabled, onClick, icon) => (
    <Box
      as="button"
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      display="grid"
      placeItems="center"
      w="28px"
      h="28px"
      borderRadius="8px"
      border="1px solid transparent"
      bg="transparent"
      color={disabled ? muted : ink}
      opacity={disabled ? 0.45 : 1}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      transition="background 0.15s ease"
      _hover={{ bg: disabled ? 'transparent' : subtle }}
    >
      {icon}
    </Box>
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
            minH={{ base: 720, md: 760 }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={{ base: 4, md: 8 }}
            py={12}
            overflow="hidden"
            bg={canvas}
            backgroundImage={glow}
          >
            <Box w="100%" maxW="620px">
              <Box
                borderRadius="20px"
                border="1px solid"
                borderColor={border}
                bg={card}
                p={{ base: 4, md: 5 }}
                boxShadow={dark ? '0 38px 80px -46px rgba(0, 0, 0, 0.9)' : '0 30px 70px -42px rgba(24, 24, 27, 0.3)'}
                style={{ backdropFilter: 'blur(10px)' }}
              >
                <Box display="flex" alignItems="center" justifyContent="space-between" gap="12px" mb="14px">
                  <Box display="flex" alignItems="center" gap="10px" minW={0}>
                    <Box
                      display="grid"
                      placeItems="center"
                      w="32px"
                      h="32px"
                      flex="none"
                      borderRadius="10px"
                      border="1px solid"
                      borderColor={border}
                      bg={subtle}
                      color={ink}
                      fontSize="13px"
                      fontWeight={650}
                    >
                      ¶
                    </Box>
                    <Box minW={0}>
                      <Box as="p" m={0} color={ink} fontSize="13px" fontWeight={650} lineHeight={1.2}>
                        Release notes
                      </Box>
                      <Box as="p" m={0} mt="2px" color={muted} fontSize="11px">
                        {words} {words === 1 ? 'word' : 'words'} · Markdown in, clean HTML out
                      </Box>
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" gap="2px">
                    {historyButton(
                      'Undo',
                      !history.canUndo,
                      () => editorRef.current?.undo(),
                      <svg
                        viewBox="0 0 24 24"
                        width="15"
                        height="15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 14 4 9l5-5" />
                        <path d="M4 9h9a6 6 0 0 1 0 12H8" />
                      </svg>
                    )}
                    {historyButton(
                      'Redo',
                      !history.canRedo,
                      () => editorRef.current?.redo(),
                      <svg
                        viewBox="0 0 24 24"
                        width="15"
                        height="15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m15 14 5-5-5-5" />
                        <path d="M20 9h-9a6 6 0 0 0 0 12h5" />
                      </svg>
                    )}
                  </Box>
                </Box>

                <RichTextEditor
                  ref={editorRef}
                  defaultMarkdown={INITIAL}
                  onChange={setDoc}
                  onHistoryChange={setHistory}
                  placeholder="Write your update"
                  blockHint="Type / for blocks"
                  aria-label="Release notes"
                  variant={variant}
                  minHeight={minHeight}
                  readOnly={readOnly}
                  theme={dark ? 'dark' : 'light'}
                />

                <Box
                  display="flex"
                  flexWrap="wrap"
                  alignItems="center"
                  justifyContent="space-between"
                  gap="8px"
                  mt="12px"
                >
                  <Box as="p" m={0} color={muted} fontSize="11px">
                    Select text for the toolbar ·{' '}
                    <Box as="span" fontFamily="monospace">
                      /
                    </Box>{' '}
                    for blocks · Ctrl+B, Ctrl+I
                  </Box>
                  <Box display="inline-flex" alignItems="center" gap="2px" p="2px" borderRadius="9px" bg={subtle}>
                    {['markdown', 'html'].map(option => (
                      <Box
                        as="button"
                        key={option}
                        type="button"
                        onClick={() => setView(option)}
                        aria-pressed={view === option}
                        px="9px"
                        py="3px"
                        borderRadius="7px"
                        border="none"
                        bg={view === option ? card : 'transparent'}
                        color={view === option ? ink : muted}
                        fontSize="10.5px"
                        fontWeight={650}
                        textTransform="uppercase"
                        letterSpacing="0.05em"
                        cursor="pointer"
                        boxShadow={view === option ? '0 1px 3px rgba(0,0,0,0.12)' : 'none'}
                      >
                        {option}
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>

              <Box mt="12px" borderRadius="14px" border="1px solid" borderColor={border} bg={card} overflow="hidden">
                <Box display="flex" alignItems="center" justifyContent="space-between" gap="10px" px="14px" py="8px">
                  <Box
                    as="p"
                    m={0}
                    color={muted}
                    fontSize="10.5px"
                    fontWeight={650}
                    textTransform="uppercase"
                    letterSpacing="0.08em"
                  >
                    Output · {view}
                  </Box>
                  <Box
                    as="button"
                    type="button"
                    onClick={copy}
                    disabled={!output}
                    px="9px"
                    h="24px"
                    borderRadius="7px"
                    border="1px solid"
                    borderColor={border}
                    bg="transparent"
                    color={copied ? ink : muted}
                    fontSize="10.5px"
                    fontWeight={600}
                    cursor={output ? 'pointer' : 'not-allowed'}
                    opacity={output ? 1 : 0.5}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Box>
                </Box>
                <Box borderTop="1px solid" borderColor={border} bg={subtle} px="14px" py="10px">
                  <Box
                    as="pre"
                    m={0}
                    maxH="150px"
                    overflow="auto"
                    color={ink}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                    fontSize="11px"
                    lineHeight={1.6}
                    whiteSpace="pre-wrap"
                    wordBreak="break-word"
                  >
                    {output || 'Start typing to see the output.'}
                  </Box>
                </Box>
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
              title="Min Height"
              min={180}
              max={380}
              step={20}
              value={minHeight}
              onChange={value => updateProp('minHeight', value)}
            />
            <PreviewSwitch title="Read only" isChecked={readOnly} onChange={value => updateProp('readOnly', value)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={richTextEditor} componentName="RichTextEditor" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default RichTextEditorDemo;
