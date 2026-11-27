import { componentManifest } from '../../constants/componentManifest';

const byPath = new Map(componentManifest.map(item => [item.path, item]));

const formatDate = date =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });

/**
 * The changelog for one component, straight from `Information.js` `updates[]`. Component changes
 * shipped without an entry will not appear here, which is the point: the array is the record.
 */
const ComponentUpdates = ({ path }) => {
  const updates = byPath.get(path)?.meta.updates ?? [];
  if (!updates.length) return null;

  const newestFirst = [...updates].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="component-updates customize-frame" aria-labelledby="component-updates-heading">
      <div className="customize-heading">
        <h2 id="component-updates-heading">Changelog</h2>
        <span className="component-updates-count">
          {updates.length} {updates.length === 1 ? 'update' : 'updates'}
        </span>
      </div>
      <ol className="component-updates-list">
        {newestFirst.map((update, index) => (
          <li className="component-updates-item" key={`${update.date}-${index}`}>
            <time className="component-updates-date" dateTime={update.date}>
              {formatDate(update.date)}
            </time>
            <p className="component-updates-note">{update.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ComponentUpdates;
