const MOTION_NOTES = {
  backgrounds:
    'This is a decorative canvas or WebGL background. Its source includes a prefers-reduced-motion guard that pauses or simplifies continuous movement, and the canvas is hidden from assistive technology. The demo controls below remain available when motion is reduced.',
  animations:
    'The motion here is decorative. Canvas and WebGL sources pause continuous animation when reduced motion is requested, and the global stylesheet collapses CSS transitions. Readable content and the Customize controls stay in the document.',
  'text-animations':
    'The readable text stays in the document while it animates. When reduced motion is requested, the source skips or shortens the animation so the message is shown immediately.',
  components:
    'Interactive states are exposed as native controls or ARIA widgets. CSS transitions collapse under prefers-reduced-motion, and canvas or WebGL sources pause continuous animation while keeping their controls available.',
  micro:
    'This micro-interaction keeps its native control or ARIA role. CSS transitions collapse under prefers-reduced-motion, and canvas or WebGL sources pause continuous animation while the control remains usable.'
};

const AccessibilityNotes = ({ componentName, description, category, propCount = 0 }) => {
  const motion = MOTION_NOTES[category] ?? MOTION_NOTES.components;

  return (
    <section className="a11y-notes" aria-labelledby="a11y-notes-title">
      <header className="a11y-notes-head">
        <p className="a11y-notes-kicker">Accessibility</p>
        <h2 id="a11y-notes-title">{componentName}</h2>
        {description && <p className="a11y-notes-lede">{description}</p>}
      </header>

      <div className="a11y-notes-grid">
        <article className="a11y-notes-card">
          <h3>Motion</h3>
          <p>{motion}</p>
        </article>

        <article className="a11y-notes-card">
          <h3>Keyboard</h3>
          <p>
            Use <kbd>Tab</kbd> to reach the demo and its Customize controls. Sliders respond to arrow keys plus{' '}
            <kbd>Home</kbd> and <kbd>End</kbd>; switches toggle with <kbd>Space</kbd>. Decorative canvases are not tab
            stops.
          </p>
        </article>

        <article className="a11y-notes-card">
          <h3>Contrast</h3>
          <p>
            The docs chrome uses <code>--text-muted</code> at 7.7:1 or better on both themes. When recolouring this
            component, keep body text at 4.5:1 against its surface (3:1 for large text and UI boundaries) and check both
            light and dark presets.
          </p>
        </article>

        <article className="a11y-notes-card">
          <h3>Screen readers</h3>
          <p>
            {propCount > 0
              ? `${componentName} exposes ${propCount} configurable ${propCount === 1 ? 'prop' : 'props'}; its demo is announced with the description above.`
              : `${componentName}'s demo is announced with the description above.`}{' '}
            Canvas-only effects are announced by name and description rather than by their internal drawing calls.
          </p>
        </article>
      </div>
    </section>
  );
};

export default AccessibilityNotes;
