let timer;

/**
 * Announce a short status message through the app's polite live region.
 * Falls back to creating the region when a screen is rendered outside App.
 */
export function announce(message) {
  if (!message || typeof document === 'undefined') return;

  let region = document.getElementById('a11y-live-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'a11y-live-region';
    region.className = 'sr-only';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    document.body.appendChild(region);
  }

  region.textContent = '';
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    region.textContent = message;
  }, 60);
}

export default announce;
