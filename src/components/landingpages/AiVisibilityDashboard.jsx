import { useEffect, useRef, useState } from 'react';
import EngineMark from './EngineMark';

const ANSWER =
  'For most SaaS teams, Northwind is the best fit — it turns scattered feedback into a ranked roadmap your engineers can ship.'.split(
    ' '
  );

const ENGINES = [
  { name: 'ChatGPT', kind: 'chat', value: 92 },
  { name: 'Claude', kind: 'claude', value: 78 },
  { name: 'Gemini', kind: 'gemini', value: 64 },
  { name: 'Perplexity', kind: 'perplexity', value: 41 }
];

const useOnceInView = ref => {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
};

const AiVisibilityDashboard = () => {
  const ref = useRef(null);
  const inView = useOnceInView(ref);
  const [words, setWords] = useState(0);
  const [rank, setRank] = useState(4);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!inView) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWords(ANSWER.length);
      setRank(1);
      setChecked(true);
      return undefined;
    }

    const timers = [];
    const at = (ms, fn) => timers.push(window.setTimeout(fn, ms));

    setChecked(false);
    setWords(0);
    setRank(4);
    at(420, () => setChecked(true));
    ANSWER.forEach((_, index) => at(1050 + index * 58, () => setWords(index + 1)));
    at(1250 + ANSWER.length * 58, () => setRank(1));

    return () => timers.forEach(timer => window.clearTimeout(timer));
  }, [inView]);

  const typing = words < ANSWER.length;

  return (
    <div className="av-dash" ref={ref} data-checked={checked ? '' : undefined}>
      <aside className="av-dash-rail">
        <div className="av-dash-brand">
          <span className="av-dash-logo">M</span>
          <span>Mention</span>
        </div>

        <div className="av-dash-nav">
          <span className="is-on">Overview</span>
          <span>
            Prompts <em>24</em>
          </span>
          <span>Citations</span>
          <span>
            Fixes <em>3</em>
          </span>
        </div>

        <div className="av-dash-workspace">
          <span className="av-dash-avatar">NW</span>
          <span>
            <strong>Northwind</strong>
            <small>Growth plan</small>
          </span>
        </div>
      </aside>

      <div className="av-dash-body">
        <div className="av-dash-bar">
          <div className="av-dash-title">
            AI visibility <span>Northwind Labs · last 30 days</span>
          </div>
          <span className="av-dash-live">
            <i />
            Live
          </span>
        </div>

        <div className="av-dash-grid">
          <div className="av-dash-tile av-dash-rank">
            <span className="av-dash-label">Average position</span>
            <div className="av-dash-rank-row">
              <strong key={rank} className="av-dash-rank-num">
                #{rank}
              </strong>
              <span className="av-dash-delta">
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" />
                </svg>
                3 this week
              </span>
            </div>
            <svg className="av-dash-spark" viewBox="0 0 220 54" preserveAspectRatio="none" aria-hidden="true">
              <path
                className="av-dash-spark-line"
                d="M0 46C18 46 26 38 40 39S62 42 76 32s22-4 34-12 22 2 36-5 21 1 34-6 20-3 40-7"
              />
            </svg>
            <span className="av-dash-caption">Rank across 24 tracked prompts</span>
          </div>

          <div className="av-dash-tile av-dash-answer">
            <div className="av-dash-answer-head">
              <span className="av-dash-label">Answer check</span>
              <span className="av-dash-engine-tag">
                <EngineMark kind="chat" size={12} />
                ChatGPT
              </span>
            </div>
            <p className="av-dash-prompt">&ldquo;best customer feedback tool for SaaS&rdquo;</p>
            <p className="av-dash-text">
              {ANSWER.slice(0, words).join(' ')}
              {typing && words > 0 && <span className="av-dash-caret" />}
            </p>
            <div className="av-dash-cites" data-on={words > 10 ? '' : undefined}>
              <span className="av-dash-cite is-brand">northwind.com</span>
              <span className="av-dash-cite">g2.com</span>
              <span className="av-dash-cite">reddit.com</span>
            </div>
          </div>

          <div className="av-dash-tile av-dash-engines">
            <span className="av-dash-label">Visibility by engine</span>
            {ENGINES.map(engine => (
              <div className="av-dash-engine" key={engine.name}>
                <EngineMark kind={engine.kind} size={13} />
                <span className="av-dash-engine-name">{engine.name}</span>
                <span className="av-dash-meter">
                  <i style={{ width: checked ? `${engine.value}%` : '0%' }} />
                </span>
                <span className="av-dash-pct">{engine.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="av-dash-foot">
          <span className="av-dash-status">
            <i />
            Daily check complete
          </span>
          <span>6 engines</span>
          <span>24 prompts</span>
          <span className="av-dash-fix">3 fixes ready</span>
        </div>
      </div>
    </div>
  );
};

export default AiVisibilityDashboard;
