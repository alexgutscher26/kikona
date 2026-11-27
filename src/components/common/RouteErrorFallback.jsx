import { Link } from 'react-router-dom';

const errorMessage = error => {
  if (!error) return 'Unknown render error';
  return error.message ? String(error.message) : String(error);
};

const RouteErrorFallback = ({ error, onRetry }) => (
  <main
    id="main-content"
    className="route-error"
    data-testid="route-error"
    aria-labelledby="route-error-title"
    tabIndex={-1}
  >
    <div className="route-error-panel">
      <span className="route-error-kicker">Kinora</span>
      <h1 id="route-error-title" className="route-error-title" role="alert">
        This page hit a snag
      </h1>
      <p className="route-error-lede">
        A component on this route failed to render. The rest of the site is still here, so you can retry or head back to
        the component library.
      </p>

      <div className="route-error-actions">
        <button type="button" className="route-error-retry" onClick={onRetry}>
          Try again
        </button>
        <Link className="route-error-home" to="/get-started/index">
          Browse components
        </Link>
      </div>

      <details className="route-error-details">
        <summary>Error details</summary>
        <pre>{errorMessage(error)}</pre>
      </details>

      <button type="button" className="route-error-reload" onClick={() => window.location.reload()}>
        Reload the page
      </button>
    </div>
  </main>
);

export default RouteErrorFallback;
