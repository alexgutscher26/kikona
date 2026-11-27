import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/common/Breadcrumbs';
import BackToTopButton from '../components/common/BackToTopButton';
import ResponsivePoster from '../components/common/ResponsivePoster';
import { componentMetadata } from '../constants/Information';
import usePageSEO from '../hooks/usePageSEO';
import { componentPath, fromPascal } from '../utils/componentPath';
import { mediaUrl } from '../utils/media';

const RECENT_DAYS = 90;

const ENTRIES = Object.entries(componentMetadata)
  .filter(([, meta]) => !meta.hidden)
  .map(([key, meta]) => {
    let path = componentPath(key);
    try {
      path = new URL(meta.docsUrl).pathname;
    } catch {
      // Keep the generated path.
    }
    return { key, meta, path, label: fromPascal(meta.name ?? key.split('/')[1]) };
  });

const day = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = value =>
  day(value)?.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) ?? value;

const WhatsNewPage = () => {
  usePageSEO(
    {
      title: "What's new | Kinora",
      description: 'Components added in the last 90 days and the latest updates to existing Kinora components.',
      path: '/whats-new'
    },
    {}
  );

  const cutoff = useMemo(() => Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000, []);

  const recent = useMemo(
    () =>
      ENTRIES.filter(entry => {
        const added = day(entry.meta.added);
        return added && added.getTime() >= cutoff;
      }).sort((a, b) => b.meta.added.localeCompare(a.meta.added)),
    [cutoff]
  );

  const updates = useMemo(
    () =>
      ENTRIES.flatMap(entry =>
        (entry.meta.updates ?? [])
          .filter(update => {
            const date = day(update.date);
            return date && date.getTime() >= cutoff;
          })
          .map(update => ({ ...update, entry }))
      )
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 12),
    [cutoff]
  );

  const groups = useMemo(() => {
    const map = new Map();
    for (const entry of recent) {
      const date = day(entry.meta.added);
      const label = date
        ? date.toLocaleDateString('en', { month: 'long', year: 'numeric' })
        : 'Undated';
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(entry);
    }
    return [...map.entries()];
  }, [recent]);

  return (
    <>
      <header className="whatsnew-header page-transition-fade">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: "What's new", path: '/whats-new' }]} />
        <h1 className="whatsnew-title">What&apos;s new</h1>
        <p className="whatsnew-intro">
          Everything that landed in the last {RECENT_DAYS} days: {recent.length} new{' '}
          {recent.length === 1 ? 'component' : 'components'} and {updates.length} recent{' '}
          {updates.length === 1 ? 'update' : 'updates'}.
        </p>
      </header>

      {groups.length > 0 ? (
        <section className="whatsnew-section" aria-labelledby="whatsnew-components">
          <h2 id="whatsnew-components" className="whatsnew-heading">
            New components
          </h2>
          {groups.map(([month, entries]) => (
            <div key={month} className="whatsnew-group">
              <h3 className="whatsnew-month">{month}</h3>
              <div className="whatsnew-grid">
                {entries.map(entry => {
                  const base = entry.meta.videoUrl
                    ? mediaUrl(entry.meta.videoUrl.replace(/\.(webm|mp4)$/i, ''))
                    : '';
                  return (
                    <Link key={entry.key} to={entry.path} className="whatsnew-card">
                      <span className="whatsnew-card-media">
                        {base ? <ResponsivePoster base={base} /> : null}
                      </span>
                      <span className="whatsnew-card-body">
                        <span className="whatsnew-card-category">{fromPascal(entry.meta.category)}</span>
                        <span className="whatsnew-card-title">{entry.label}</span>
                        <span className="whatsnew-card-date">
                          <time dateTime={entry.meta.added}>{formatDate(entry.meta.added)}</time>
                        </span>
                        <span className="whatsnew-card-description">{entry.meta.description}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <p className="whatsnew-empty">No components were added in the last {RECENT_DAYS} days.</p>
      )}

      {updates.length > 0 ? (
        <section className="whatsnew-section" aria-labelledby="whatsnew-updates">
          <h2 id="whatsnew-updates" className="whatsnew-heading">
            Recent updates
          </h2>
          <ul className="whatsnew-updates">
            {updates.map(update => (
              <li key={`${update.entry.key}-${update.date}-${update.note.slice(0, 24)}`}>
                <time dateTime={update.date}>{formatDate(update.date)}</time>
                <div>
                  <Link to={update.entry.path} className="whatsnew-update-link">
                    {update.entry.label}
                  </Link>
                  <p>{update.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <BackToTopButton />
    </>
  );
};

export default WhatsNewPage;
