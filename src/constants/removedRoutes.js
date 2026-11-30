// URLs for components that no longer exist. Requests are answered by the Worker:
//   - a string value redirects (301) to the replacement path;
//   - `null` returns 410 Gone so search engines drop the URL instead of following a soft 404.
// Record an entry here whenever scripts/removeComponent.js deletes a component.
export const REMOVED_ROUTES = {
  '/components/agent-pipeline': '/agents/agent-pipeline',
  '/components/agent-clearance-deck': '/agents/agent-clearance-deck',
  '/components/agent-activity-feed': '/agents/agent-activity-feed',
  '/components/cognitive-pulse-monitor': '/agents/cognitive-pulse-monitor',
  '/components/capability-matrix': '/agents/capability-matrix',
  '/components/agent-usage-card': '/agents/agent-usage-card',
  '/components/priority-sort-lane': '/agents/priority-sort-lane',
  '/components/realtime-voice': '/agents/realtime-voice',
  '/components/circular-carousel': '/galleries/circular-carousel',
  '/components/flex-carousel': '/galleries/flex-carousel',
  '/components/infinite-spiral': '/galleries/infinite-spiral',
  '/components/depth-carousel': '/galleries/depth-carousel',
  '/components/drift-wall': '/galleries/drift-wall',
  '/components/accordion-gallery': '/galleries/accordion-gallery',
  '/components/circular-gallery': '/galleries/circular-gallery',
  '/components/dome-gallery': '/galleries/dome-gallery',
  '/components/masonry': '/galleries/masonry',
  '/components/chroma-grid': '/galleries/chroma-grid',
  '/components/infinite-menu': '/galleries/infinite-menu',
  '/components/carousel': '/galleries/carousel',
  '/components/image-compare': '/galleries/image-compare',
  '/components/breadcrumbs': '/navigation/breadcrumbs',
  '/components/card-nav': '/navigation/card-nav',
  '/components/line-sidebar': '/navigation/line-sidebar',
  '/components/pill-nav': '/navigation/pill-nav',
  '/components/gooey-nav': '/navigation/gooey-nav',
  '/components/staggered-menu': '/navigation/staggered-menu',
  '/components/dock': '/navigation/dock',
  '/components/icon-dock': '/navigation/icon-dock',
  '/components/option-wheel': '/navigation/option-wheel',
  '/backgrounds/beams': null
};
