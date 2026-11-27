import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useComponentPropsContext } from '../../hooks/useComponentPropsContext';
import { buildEmbedPath, buildEmbedSnippet } from '../../utils/embed';
import CodeSection from './CodeSection';
import CodeHighlighter, { CodeCopyButton } from './CodeHighlighter';

const EmbedSection = ({ componentName }) => {
  const { pathname } = useLocation();
  const { props, defaultProps, demoOnlyProps } = useComponentPropsContext();

  const embedUrl = useMemo(() => {
    const path = buildEmbedPath(pathname, props, defaultProps, demoOnlyProps);
    return typeof window === 'undefined' ? path : `${window.location.origin}${path}`;
  }, [pathname, props, defaultProps, demoOnlyProps]);

  const snippet = useMemo(
    () =>
      buildEmbedSnippet({
        url: embedUrl,
        origin: typeof window === 'undefined' ? 'https://kinora.dev' : window.location.origin,
        componentName
      }),
    [embedUrl, componentName]
  );

  return (
    <CodeSection
      title="Embed"
      note="Living iframe preview"
      actions={
        <>
          <a className="docs-embed-open" href={embedUrl} target="_blank" rel="noreferrer">
            Open preview
          </a>
          <CodeCopyButton codeString={snippet} />
        </>
      }
    >
      <p className="docs-embed-note">
        Drop this iframe anywhere. Send <code>kinora:set-props</code> from the parent page to update the demo without
        reloading it.
      </p>
      <CodeHighlighter snippetId="embed" language="jsx" codeString={snippet} showCopyButton={false} />
    </CodeSection>
  );
};

export default EmbedSection;
