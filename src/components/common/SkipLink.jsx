const SkipLink = () => (
  <a
    className="skip-link"
    href="#main-content"
    onClick={event => {
      const main = document.getElementById('main-content');
      if (!main) return;
      event.preventDefault();

      const focusMain = () => {
        main.focus({ preventScroll: true });
        if (document.activeElement !== main) return false;
        main.scrollIntoView({ block: 'start', behavior: 'auto' });
        return true;
      };

      if (focusMain()) return;

      // The landing page keeps its content inert until the loader finishes.
      // Retry briefly so the skip link still lands somewhere useful if pressed early.
      let attempts = 0;
      const retry = window.setInterval(() => {
        attempts += 1;
        if (focusMain() || attempts >= 50) window.clearInterval(retry);
      }, 100);
    }}
  >
    Skip to content
  </a>
);

export default SkipLink;
