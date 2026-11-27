import { useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { SparklesIcon } from '@hugeicons/core-free-icons';
import { toast } from 'sonner';
import { getLanguage } from '../../utils/utils';
import { useComponentPropsContext } from '../../hooks/useComponentPropsContext';
import { injectPropsIntoCode } from '../../utils/codeGeneration';
import CliInstallation from './CliInstallation';
import EmbedSection from './EmbedSection';
import LiveSandbox from './LiveSandbox';
import CodeHighlighter, { CodeCopyButton } from './CodeHighlighter';
import CodeOptions, { CSS, Tailwind, TSCSS, TSTailwind } from './CodeOptions';
import CodeSection from './CodeSection';
import { FRAMEWORKS, buildFrameworkSnippet, frameworkLanguage } from '../../utils/frameworkSnippets';

const SKIP_KEYS = new Set(['tailwind', 'css', 'tsTailwind', 'tsCode', 'dependencies']);
const AI_EXAMPLES_ENABLED = import.meta.env.VITE_AI_EXAMPLES === '1';

const CodeExample = ({ codeObject, componentName }) => {
  const { tailwind, css, tsTailwind, tsCode, code, usage, dependencies } = codeObject;
  const { props, defaultProps, hasChanges, demoOnlyProps, computedProps } = useComponentPropsContext();
  const [aiExample, setAiExample] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [framework, setFramework] = useState('react');

  const dynamicUsage = useMemo(() => {
    if (!usage || !componentName || !props || Object.keys(props).length === 0) return usage;

    const mergedProps = { ...props, ...computedProps };
    return injectPropsIntoCode(usage, mergedProps, {}, componentName, demoOnlyProps);
  }, [usage, props, computedProps, componentName, demoOnlyProps]);

  const frameworkSnippet = useMemo(
    () => buildFrameworkSnippet(dynamicUsage, componentName, framework),
    [dynamicUsage, componentName, framework]
  );

  const generateExample = async () => {
    const mergedProps = { ...props, ...computedProps };
    const changedProps = Object.fromEntries(
      Object.entries(mergedProps).filter(([key, value]) => {
        if (demoOnlyProps?.includes(key) || typeof value === 'function') return false;
        return JSON.stringify(value) !== JSON.stringify(defaultProps?.[key]);
      })
    );

    setAiLoading(true);
    try {
      const response = await fetch('/api/example', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ component: componentName, props: changedProps })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not generate an example');
      setAiExample(data.example);
      toast.success('Example generated from your settings');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAiLoading(false);
    }
  };

  const renderCssSection = () =>
    css && (
      <CodeSection title="CSS" actions={<CodeCopyButton codeString={css} />}>
        <CodeHighlighter snippetId="css" language="css" codeString={css} showCopyButton={false} />
      </CodeSection>
    );

  return (
    <>
      <CliInstallation deps={dependencies} />

      {dynamicUsage && (
        <CodeSection
          title="Usage"
          note={hasChanges ? 'With your settings' : null}
          actions={
            <>
              {AI_EXAMPLES_ENABLED && componentName && (
                <button type="button" className="docs-tool" onClick={generateExample} disabled={aiLoading}>
                  <HugeiconsIcon icon={SparklesIcon} size={14} strokeWidth={1.6} aria-hidden="true" />
                  {aiLoading ? 'Generating…' : 'Generate with AI'}
                </button>
              )}
              <CodeCopyButton codeString={frameworkSnippet} />
            </>
          }
        >
          <div className="framework-tabs" role="tablist" aria-label="Framework">
            {FRAMEWORKS.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={framework === item.id}
                className="framework-tab"
                data-active={framework === item.id || undefined}
                onClick={() => setFramework(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <CodeHighlighter
            snippetId={`usage-${framework}`}
            language={frameworkLanguage(framework)}
            codeString={frameworkSnippet}
            showCopyButton={false}
          />
        </CodeSection>
      )}

      {dynamicUsage && <EmbedSection componentName={componentName} />}

      {componentName && <LiveSandbox componentName={componentName} />}

      {aiExample && (
        <CodeSection
          title="AI example"
          note="Generated from your settings"
          actions={<CodeCopyButton codeString={aiExample} />}
        >
          <CodeHighlighter snippetId="ai-example" language="jsx" codeString={aiExample} showCopyButton={false} />
        </CodeSection>
      )}

      {Object.entries(codeObject).map(([name, snippet]) => {
        if (SKIP_KEYS.has(name)) return null;
        if (name === 'usage') return null;

        if (name === 'code' || name === 'tsCode') {
          return (
            <div key={name}>
              <CodeOptions codeObject={codeObject} componentName={componentName} usage={dynamicUsage}>
                {tailwind && (
                  <Tailwind>
                    <CodeHighlighter snippetId="code" language="jsx" codeString={tailwind} showCopyButton={false} />
                  </Tailwind>
                )}
                {code && (
                  <CSS>
                    <CodeHighlighter snippetId="code" language="jsx" codeString={code} showCopyButton={false} />
                    {css && renderCssSection()}
                  </CSS>
                )}
                {tsTailwind && (
                  <TSTailwind>
                    <CodeHighlighter snippetId="code" language="tsx" codeString={tsTailwind} showCopyButton={false} />
                  </TSTailwind>
                )}
                {tsCode && (
                  <TSCSS>
                    <CodeHighlighter snippetId="code" language="tsx" codeString={tsCode} showCopyButton={false} />
                    {renderCssSection()}
                  </TSCSS>
                )}
              </CodeOptions>
            </div>
          );
        }

        return (
          <CodeSection key={name} title={name} actions={<CodeCopyButton codeString={snippet} />}>
            <CodeHighlighter
              snippetId={name}
              language={getLanguage(name)}
              codeString={snippet}
              showCopyButton={false}
            />
          </CodeSection>
        );
      })}
    </>
  );
};

export default CodeExample;
