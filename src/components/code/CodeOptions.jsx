import { Children, useMemo, useState } from 'react';
import { Flex, Text, Icon, Box } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';
import { Download, ExternalLink, GitCompare } from 'lucide-react';
import { toast } from 'sonner';
import { useOptions } from '../context/OptionsContext/useOptions';
import { TbMoodSad } from 'react-icons/tb';
import IconSelect from './IconSelect';
import CodeHighlighter, { CodeCopyButton } from './CodeHighlighter';
import CodeSection from './CodeSection';
import CodeCompare from './CodeCompare';
import { colors } from '../../constants/colors';
import {
  buildSandboxFiles,
  componentFileName,
  downloadPreset,
  openCodeSandbox,
  openStackBlitz
} from '../../utils/exportPreset';

import jsIcon from '../../assets/icons/js.svg';
import tsIcon from '../../assets/icons/ts.svg';
import cssIcon from '../../assets/icons/css.svg';
import twIcon from '../../assets/icons/tw.svg';

export const CSS = ({ children }) => <>{children}</>;
export const Tailwind = ({ children }) => <>{children}</>;
export const TSCSS = ({ children }) => <>{children}</>;
export const TSTailwind = ({ children }) => <>{children}</>;

const LANG_ITEMS = ['JS', 'TS'];
const STYLE_ITEMS = ['CSS', 'TW'];
const ICON_MAP = { JS: jsIcon, TS: tsIcon, CSS: cssIcon, TW: twIcon };
const COLOR_MAP = { JS: '#F7DF1E', TS: '#3178C6', CSS: '#B497CF', TW: '#38BDF8' };
const LABEL_MAP = { JS: 'JavaScript', TS: 'TypeScript', CSS: 'CSS', TW: 'Tailwind' };

const UNSUPPORTED = (
  <Flex className="code-unsupported" alignItems="center" gap={1} color={colors.textMuted}>
    <Text>Sorry, this combination is not supported</Text>
    <Icon as={TbMoodSad} />
  </Flex>
);

const findCodeHighlighter = node => {
  if (!node || typeof node !== 'object') return null;
  if (node.type === CodeHighlighter) return node;

  const nested = Children.toArray(node.props?.children);
  for (const child of nested) {
    const match = findCodeHighlighter(child);
    if (match) return match;
  }

  return null;
};

const variantSnippet = (codeObject, language, style) => {
  if (!codeObject) return '';
  if (language === 'TS') return (style === 'TW' ? codeObject.tsTailwind : codeObject.tsCode) || '';
  return (style === 'TW' ? codeObject.tailwind : codeObject.code) || '';
};

const CodeOptions = ({ children, codeObject, componentName, usage }) => {
  const { languagePreset, setLanguagePreset, stylePreset, setStylePreset } = useOptions();
  const { pathname } = useLocation();
  const [compare, setCompare] = useState(null);
  const currentLang = languagePreset || 'JS';

  const buckets = { JS: { css: null, tailwind: null }, TS: { css: null, tailwind: null } };
  Children.forEach(children, child => {
    if (!child) return;
    if (child.type === CSS) buckets.JS.css = child;
    if (child.type === Tailwind) buckets.JS.tailwind = child;
    if (child.type === TSCSS) buckets.TS.css = child;
    if (child.type === TSTailwind) buckets.TS.tailwind = child;
  });

  const renderContent = variant => {
    const node = currentLang === 'JS' ? buckets.JS[variant] : buckets.TS[variant];
    return node?.props?.children ? node : UNSUPPORTED;
  };

  const styles = STYLE_ITEMS.filter(item =>
    item === 'TW' ? buckets.JS.tailwind || buckets.TS.tailwind : buckets.JS.css || buckets.TS.css
  );
  const activeStyle = styles.includes(stylePreset) ? stylePreset : styles[0] || stylePreset;
  const styleVariant = activeStyle === 'TW' ? 'tailwind' : 'css';
  const activeNode = renderContent(styleVariant);
  const activeParts = activeNode === UNSUPPORTED ? [activeNode] : Children.toArray(activeNode?.props?.children);
  const primaryContent = activeParts[0] || activeNode;
  const additionalContent = activeParts.slice(1);
  const activeCode = findCodeHighlighter(primaryContent)?.props?.codeString;

  const activeStyleCode = activeStyle === 'TW' ? 'TW' : 'CSS';
  const activeSnippet = variantSnippet(codeObject, currentLang, activeStyleCode);
  const activeCss = activeStyleCode === 'CSS' ? codeObject?.css || '' : '';

  const compareData = useMemo(() => {
    if (!compare) return null;

    if (compare === 'lang') {
      return {
        label: 'JavaScript and TypeScript comparison',
        left: { title: 'JavaScript', code: variantSnippet(codeObject, 'JS', activeStyleCode) },
        right: { title: 'TypeScript', code: variantSnippet(codeObject, 'TS', activeStyleCode) }
      };
    }

    return {
      label: 'CSS and Tailwind comparison',
      left: { title: 'CSS', code: variantSnippet(codeObject, currentLang, 'CSS') },
      right: { title: 'Tailwind', code: variantSnippet(codeObject, currentLang, 'TW') }
    };
  }, [compare, codeObject, activeStyleCode, currentLang]);

  const toggleCompare = value => setCompare(current => (current === value ? null : value));

  const handleDownload = () => {
    if (!activeSnippet) {
      toast.error('Nothing to download for this variant');
      return;
    }
    downloadPreset({
      componentName,
      source: activeSnippet,
      css: activeCss,
      language: currentLang,
      dependencies: codeObject?.dependencies,
      usage,
      docsUrl: pathname
    });
    toast.success(`Downloaded ${componentFileName(componentName, currentLang)}`);
  };

  const buildSandbox = () => {
    const source = variantSnippet(codeObject, currentLang, 'CSS');
    if (!source) {
      toast.error('The sandbox export needs the CSS variant');
      return null;
    }
    return buildSandboxFiles({
      componentName,
      source,
      css: codeObject?.css || '',
      language: currentLang,
      dependencies: codeObject?.dependencies,
      usage,
      docsUrl: pathname
    });
  };

  const handleStackBlitz = () => {
    const files = buildSandbox();
    if (!files) return;
    openStackBlitz(files, { title: `Kinora — ${componentName}`, file: 'src/App.jsx' });
    toast.success('Opening StackBlitz…');
  };

  const handleCodeSandbox = () => {
    const files = buildSandbox();
    if (!files) return;
    openCodeSandbox(files, { file: '/src/App.jsx' });
    toast.success('Opening CodeSandbox…');
  };

  return (
    <>
      <CodeSection
        title="Code"
        actions={
          <>
            <IconSelect
              collection={LANG_ITEMS}
              value={currentLang}
              onChange={setLanguagePreset}
              iconMap={ICON_MAP}
              labelMap={LABEL_MAP}
              colorMap={COLOR_MAP}
              width="140px"
              contentWidth="172px"
              triggerHeight={8}
              triggerRadius="7px"
              triggerClassName="section-header-select"
              placement="bottom-start"
            />
            {styles.length > 1 && (
              <IconSelect
                collection={STYLE_ITEMS}
                value={stylePreset}
                onChange={setStylePreset}
                iconMap={ICON_MAP}
                labelMap={LABEL_MAP}
                colorMap={COLOR_MAP}
                width="125px"
                contentWidth="154px"
                triggerHeight={8}
                triggerRadius="7px"
                triggerClassName="section-header-select"
                placement="bottom-start"
              />
            )}
            <CodeCopyButton codeString={activeCode} />
          </>
        }
      >
        <Box>
          <div className="code-tools">
            <div className="code-tools-group" role="group" aria-label="Compare variants">
              <button
                type="button"
                className="code-tool"
                aria-pressed={compare === 'lang'}
                onClick={() => toggleCompare('lang')}
              >
                <GitCompare size={14} aria-hidden="true" />
                JS ↔ TS
              </button>
              <button
                type="button"
                className="code-tool"
                aria-pressed={compare === 'style'}
                onClick={() => toggleCompare('style')}
              >
                <GitCompare size={14} aria-hidden="true" />
                CSS ↔ Tailwind
              </button>
            </div>
            <div className="code-tools-group" role="group" aria-label="Export code">
              <button type="button" className="code-tool" onClick={handleDownload}>
                <Download size={14} aria-hidden="true" />
                Download
              </button>
              <button type="button" className="code-tool" onClick={handleStackBlitz}>
                <ExternalLink size={14} aria-hidden="true" />
                StackBlitz
              </button>
              <button type="button" className="code-tool" onClick={handleCodeSandbox}>
                <ExternalLink size={14} aria-hidden="true" />
                CodeSandbox
              </button>
            </div>
          </div>
          {compareData ? <CodeCompare {...compareData} /> : primaryContent}
        </Box>
      </CodeSection>
      {additionalContent}
    </>
  );
};

export default CodeOptions;
