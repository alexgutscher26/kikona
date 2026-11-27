import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useComponentPropsContext } from '../../hooks/useComponentPropsContext';
import {
  EMBED_MESSAGE_TYPE,
  EMBED_READY_TYPE,
  buildEmbedPath,
  normalizeEmbedProps
} from '../../utils/embed';
import CodeSection from './CodeSection';

const isPrimitive = value => ['string', 'number', 'boolean'].includes(typeof value);

const serializableProps = (props, defaultProps, demoOnlyProps) => {
  const demoOnly = new Set(demoOnlyProps);
  const result = {};

  for (const [name, value] of Object.entries(props || {})) {
    if (demoOnly.has(name) || !Object.hasOwn(defaultProps || {}, name)) continue;
    if (value === undefined || value === null || typeof value === 'function') continue;
    if (Array.isArray(value)) {
      if (value.every(isPrimitive)) result[name] = value;
      continue;
    }
    if (isPrimitive(value)) result[name] = value;
  }

  return result;
};

const formatProps = props => JSON.stringify(props, null, 2);

const LiveSandbox = ({ componentName }) => {
  const { pathname } = useLocation();
  const { props, defaultProps, demoOnlyProps } = useComponentPropsContext();
  const frameRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [runId, setRunId] = useState(0);
  const [error, setError] = useState('');

  // The editor and the frame are seeded with the configuration the panel
  // opened with; later edits stay inside the panel.
  const [value, setValue] = useState(() => formatProps(serializableProps(props, defaultProps, demoOnlyProps)));
  const [frameSrc] = useState(() => buildEmbedPath(pathname, props, defaultProps, demoOnlyProps));

  const send = useCallback(
    text => {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        setError('That is not valid JSON. The preview keeps the last valid props.');
        return false;
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setError('Props must be a JSON object, for example { "text": "Hello" }.');
        return false;
      }

      const updates = normalizeEmbedProps(parsed, defaultProps);
      setError('');

      // The frame is sandboxed without allow-same-origin, so its origin is
      // opaque and a concrete targetOrigin would drop the message. The payload
      // is plain data and the embed validates every key and type again.
      frameRef.current?.contentWindow?.postMessage({ type: EMBED_MESSAGE_TYPE, props: updates }, '*');
      return true;
    },
    [defaultProps]
  );

  useEffect(() => {
    const onMessage = event => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      if (event.data?.type === EMBED_READY_TYPE) setReady(true);
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => send(value), 350);
    return () => window.clearTimeout(timer);
  }, [value, ready, send]);

  const reset = () => {
    setValue(formatProps(serializableProps(props, defaultProps, demoOnlyProps)));
    setError('');
  };

  const restart = () => {
    setReady(false);
    setRunId(id => id + 1);
  };

  return (
    <CodeSection
      title="Live sandbox"
      note="Sandboxed iframe · no code runs in this page"
      actions={
        <>
          {started && (
            <button type="button" className="docs-tool" onClick={restart}>
              Restart
            </button>
          )}
          <button type="button" className="docs-tool" onClick={reset}>
            Reset to current
          </button>
        </>
      }
    >
      <p className="docs-embed-note">
        Edit the props as JSON and the frame updates as you type. It is sandboxed with{' '}
        <code>allow-scripts</code> and no same-origin access, so nothing inside it can touch this page. It loads a
        second copy of the demo only when you start it.
      </p>
      <div className="live-sandbox">
        <textarea
          className="live-sandbox-editor"
          value={value}
          onChange={event => setValue(event.target.value)}
          spellCheck={false}
          aria-label={`${componentName} props JSON`}
        />
        {started ? (
          <iframe
            key={runId}
            ref={frameRef}
            className="live-sandbox-frame"
            src={frameSrc}
            title={`${componentName} live sandbox`}
            sandbox="allow-scripts"
            onLoad={() => send(value)}
          />
        ) : (
          <div className="live-sandbox-idle">
            <p>The frame stays off until you start it, so opening the Code tab does not load a second demo.</p>
            <div className="live-sandbox-idle-actions">
              <button type="button" className="docs-tool" onClick={() => setStarted(true)}>
                Start sandbox
              </button>
              <a className="docs-embed-open" href={frameSrc} target="_blank" rel="noreferrer">
                Open preview in a new tab
              </a>
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="live-sandbox-error" role="status">
          {error}
        </p>
      )}
    </CodeSection>
  );
};

export default LiveSandbox;
