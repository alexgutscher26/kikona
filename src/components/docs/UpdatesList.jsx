import { componentManifest } from '../../constants/componentManifest';

const formatDate = date =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });

const entries = componentManifest
  .filter(item => !item.hidden && item.meta.updates?.length)
  .map(item => ({
    name: item.name,
    path: item.path,
    category: item.category,
    updates: [...item.meta.updates].sort((a, b) => b.date.localeCompare(a.date))
  }))
  .sort((a, b) => b.updates[0].date.localeCompare(a.updates[0].date) || a.name.localeCompare(b.name));

/**
 * Every recorded component change, newest first, grouped by component. This is the closest thing the
 * library has to per-component release notes: it is generated from `Information.updates[]`, so it can
 * never drift from the changelog or the sitemap dates.
 */
const UpdatesList = () => (
  <div className="upgrade-list">
    {entries.map(entry => (
      <details className="upgrade-item" key={entry.path}>
        <summary className="upgrade-summary">
          <span className="upgrade-name">{entry.name}</span>
          <span className="upgrade-meta">
            {entry.category} · {entry.updates.length} {entry.updates.length === 1 ? 'change' : 'changes'} · latest{' '}
            {formatDate(entry.updates[0].date)}
          </span>
        </summary>
        <ul className="upgrade-changes">
          {entry.updates.map(update => (
            <li className="upgrade-change" key={`${update.date}-${update.note}`}>
              <time className="upgrade-date" dateTime={update.date}>
                {formatDate(update.date)}
              </time>
              <p className="upgrade-note">{update.note}</p>
            </li>
          ))}
        </ul>
      </details>
    ))}
  </div>
);

export default UpdatesList;
