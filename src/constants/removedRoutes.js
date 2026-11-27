// URLs for components that no longer exist. Requests are answered by the Worker:
//   - a string value redirects (301) to the replacement path;
//   - `null` returns 410 Gone so search engines drop the URL instead of following a soft 404.
// Record an entry here whenever scripts/removeComponent.js deletes a component.
export const REMOVED_ROUTES = {
  '/backgrounds/beams': null
};
