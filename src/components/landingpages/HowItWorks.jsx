import { useEffect, useState } from 'react';
import EngineMark from './EngineMark';

const STEPS = [
  {
    label: 'Add your brand',
    caption: 'One domain, and we find the questions your buyers already ask.'
  },
  {
    label: 'Choose the prompts',
    caption: 'Keep the checks that matter, drop the noise, add your own.'
  },
  {
    label: 'Ship the fixes',
    caption: 'Every gap comes with a page change you can hand to a writer.'
  }
];

const STEP_MS = 4600;

const BrandScreen = () => (
  <>
    <span className="av-screen-kicker">Step 1</span>
    <h3 className="av-screen-title">Where should we look?</h3>
    <div className="av-field">
      <span>https://</span>
      <strong>northwind.com</strong>
      <i className="av-field-caret" aria-hidden="true" />
    </div>
    <div className="av-screen-checks">
      <span>
        <EngineMark kind="chat" size={13} />
        Reading your pages
        <b>&#10003;</b>
      </span>
      <span>
        <EngineMark kind="claude" size={13} />
        Finding category prompts
        <b>&#10003;</b>
      </span>
      <span className="is-pending">
        <EngineMark kind="gemini" size={13} />
        Building your baseline
        <b>&hellip;</b>
      </span>
    </div>
  </>
);

const PromptScreen = () => (
  <>
    <span className="av-screen-kicker">Step 2</span>
    <h3 className="av-screen-title">Prompts we will track</h3>
    <div className="av-prompt-list">
      <span className="av-prompt is-on">
        best customer feedback tool for SaaS <i>&#10003;</i>
      </span>
      <span className="av-prompt is-on">
        northwind vs productboard <i>&#10003;</i>
      </span>
      <span className="av-prompt">how to prioritize feature requests</span>
      <span className="av-prompt is-add">+ Add a prompt</span>
    </div>
  </>
);

const FixScreen = () => (
  <>
    <span className="av-screen-kicker">Step 3</span>
    <h3 className="av-screen-title">3 fixes ready</h3>
    <div className="av-fix-list">
      <span className="av-fix is-done">
        <i>&#10003;</i>
        Rewrite the pricing answer
        <em>Page 1</em>
      </span>
      <span className="av-fix is-done">
        <i>&#10003;</i>
        Add a comparison table
        <em>Page 2</em>
      </span>
      <span className="av-fix">
        <i />
        Publish a category definition
        <em>New</em>
      </span>
    </div>
    <div className="av-diff av-diff--compact">
      <span className="av-diff-line av-diff-line--del">Pricing starts at $20/month.</span>
      <span className="av-diff-line av-diff-line--add">Starter is free. Growth is $49/month with a 14-day trial.</span>
    </div>
  </>
);

const SCREENS = [BrandScreen, PromptScreen, FixScreen];

const HowItWorks = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (paused || reduced) return undefined;
    const timer = window.setInterval(() => setActive(step => (step + 1) % STEPS.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduced, active]);

  const Screen = SCREENS[active];

  return (
    <div className="av-how" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ol className="av-steps">
        {STEPS.map((step, index) => {
          const on = index === active;
          return (
            <li key={step.label}>
              <button
                type="button"
                className={`av-step${on ? ' is-on' : ''}`}
                aria-pressed={on}
                onClick={() => setActive(index)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
              >
                <span className="av-step-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="av-step-body">
                  <strong>{step.label}</strong>
                  <span>{step.caption}</span>
                </span>
                <span className="av-step-bar" aria-hidden="true">
                  <i
                    key={on ? `on-${active}` : 'off'}
                    style={{ animationPlayState: paused || reduced ? 'paused' : 'running' }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="av-screen">
        <div className="av-screen-bar">
          <span className="av-screen-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="av-screen-url">mention.app / {['brand', 'prompts', 'fixes'][active]}</span>
          <span className="av-screen-live">
            <i />
            live
          </span>
        </div>
        <div className="av-screen-body" key={active}>
          <Screen />
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
