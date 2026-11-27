import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import Breadcrumbs from '../components/common/Breadcrumbs';
import BackToTopButton from '../components/common/BackToTopButton';
import ResponsivePoster from '../components/common/ResponsivePoster';
import { componentMetadata } from '../constants/Information';
import { searchIndex } from '../constants/searchIndex';
import usePageSEO from '../hooks/usePageSEO';
import usePreviewMediaAllowed from '../hooks/usePreviewMediaAllowed';
import { componentPath, fromPascal } from '../utils/componentPath';
import { formatKb, getBundleKb } from '../utils/bundleSize';
import { mediaUrl } from '../utils/media';
import { tagsFor } from '../utils/tags';

const ENTRIES = Object.entries(componentMetadata)
  .filter(([, meta]) => !meta.hidden)
  .map(([key, meta]) => {
    let path = '';
    try {
      path = new URL(meta.docsUrl).pathname;
    } catch {
      path = componentPath(key);
    }
    return { key, meta, path, label: fromPascal(meta.name ?? key.split('/')[1]) };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

const KEYS = ENTRIES.map(entry => entry.key);
const PROPS_BY_PATH = new Map(searchIndex.map(entry => [entry.path, entry.props]));

const CompareMedia = ({ meta }) => {
  const previewAllowed = usePreviewMediaAllowed();
  const base = meta.videoUrl ? mediaUrl(meta.videoUrl.replace(/\.(webm|mp4)$/i, '')) : '';

  if (!base) {
    return (
      <div className="compare-media compare-media--empty" aria-hidden="true">
        {`<${meta.name || 'Component'} />`}
      </div>
    );
  }

  if (!previewAllowed) {
    return (
      <div className="compare-media">
        <ResponsivePoster base={base} eager />
      </div>
    );
  }

  return (
    <div className="compare-media">
      <video autoPlay loop muted playsInline preload="metadata" poster={`${base}.webp`}>
        <source src={`${base}.webm`} type="video/webm" />
        <source src={`${base}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
};

const ComparePanel = ({ componentKey }) => {
  const meta = componentMetadata[componentKey];
  if (!meta) return null;
  const path = ENTRIES.find(entry => entry.key === componentKey)?.path ?? componentPath(componentKey);
  const props = PROPS_BY_PATH.get(path) ?? [];
  const tags = tagsFor(meta);
  const kb = getBundleKb(meta.name);

  return (
    <article className="compare-panel">
      <CompareMedia meta={meta} />

      <div className="compare-panel-body">
        <div className="compare-panel-heading">
          <div>
            <p className="compare-panel-category">{fromPascal(meta.category)}</p>
            <h2 className="compare-panel-title">{fromPascal(meta.name)}</h2>
          </div>
          <Link className="compare-open" to={path}>
            Open component
          </Link>
        </div>

        <p className="compare-panel-description">{meta.description}</p>

        <dl className="compare-stats">
          <div>
            <dt>Demo bundle</dt>
            <dd>{formatKb(kb)}</dd>
          </div>
          <div>
            <dt>Props</dt>
            <dd>{props.length}</dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>
              <time dateTime={meta.added}>{meta.added}</time>
            </dd>
          </div>
        </dl>

        {props.length > 0 ? (
          <div className="compare-props">
            <p className="compare-label">Props</p>
            <ul className="compare-prop-list">
              {props.slice(0, 12).map(prop => (
                <li key={prop}>{prop}</li>
              ))}
              {props.length > 12 ? <li className="compare-prop-more">+{props.length - 12} more</li> : null}
            </ul>
          </div>
        ) : null}

        {tags.length > 0 ? (
          <div className="compare-tags">
            {tags.map(tag => (
              <span key={tag} className="compare-tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
};

const ComparePage = () => {
  const [aParam, setAParam] = useQueryState('a', parseAsString);
  const [bParam, setBParam] = useQueryState('b', parseAsString);

  const first = KEYS.includes(aParam) ? aParam : KEYS[0];
  const second = KEYS.includes(bParam) && bParam !== first ? bParam : (KEYS.find(key => key !== first) ?? first);

  usePageSEO(
    {
      title: 'Compare components | Kinora',
      description:
        'Put two Kinora components side by side: preview, props, tags and demo bundle size, before you copy either one.',
      path: '/compare'
    },
    {}
  );

  const chooseFirst = key => {
    setAParam(key);
    if (key === second) {
      setBParam(KEYS.find(candidate => candidate !== key) ?? null);
    }
  };

  const chooseSecond = key => {
    setBParam(key);
    if (key === first) {
      setAParam(KEYS.find(candidate => candidate !== key) ?? null);
    }
  };

  const swap = () => {
    setAParam(second);
    setBParam(first);
  };

  const options = useMemo(
    () =>
      ENTRIES.map(entry => (
        <option key={entry.key} value={entry.key}>
          {entry.label} · {fromPascal(entry.meta.category)}
        </option>
      )),
    []
  );

  return (
    <>
      <header className="compare-header page-transition-fade">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Compare', path: '/compare' }
          ]}
        />
        <h1 className="compare-title">Compare components</h1>
        <p className="compare-intro">
          Two components, side by side: the recorded preview, the props each one exposes, its tags and the size of its
          demo bundle.
        </p>
      </header>

      <div className="compare-controls">
        <label className="compare-field">
          <span>First</span>
          <select value={first} onChange={event => chooseFirst(event.target.value)} aria-label="First component">
            {options}
          </select>
        </label>

        <button type="button" className="compare-swap" onClick={swap} aria-label="Swap the two components">
          ⇄ Swap
        </button>

        <label className="compare-field">
          <span>Second</span>
          <select value={second} onChange={event => chooseSecond(event.target.value)} aria-label="Second component">
            {options}
          </select>
        </label>
      </div>

      <div className="compare-grid">
        <ComparePanel componentKey={first} />
        <ComparePanel componentKey={second} />
      </div>

      <p className="compare-note">
        Bundle size is the uncompressed demo chunk (JavaScript and its stylesheet) from the production build, not an npm
        package. Shared vendor code is excluded.
      </p>

      <BackToTopButton />
    </>
  );
};

export default ComparePage;
