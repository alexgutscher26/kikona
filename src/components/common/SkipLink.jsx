const SkipLink = () => (
  <a
    className="skip-link"
    href="#main-content"
    onClick={event => {
      const main = document.getElementById('main-content');
      if (!main) return;
      event.preventDefault();
      main.focus({ preventScroll: false });
      main.scrollIntoView({ block: 'start', behavior: 'auto' });
    }}
  >
    Skip to content
  </a>
);

export default SkipLink;
