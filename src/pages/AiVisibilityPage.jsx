import { useState } from 'react';
import useScrollToTop from '../hooks/useScrollToTop';
import usePageSEO from '../hooks/usePageSEO';
import Navbar from '../components/landingnew/Navbar/Navbar';
import Footer from '../components/landingnew/Footer/Footer';
import EngineMark from '../components/landingpages/EngineMark';
import AiVisibilityDashboard from '../components/landingpages/AiVisibilityDashboard';
import HowItWorks from '../components/landingpages/HowItWorks';
import '../css/ai-visibility.css';

const ENGINES = [
  { name: 'ChatGPT', kind: 'chat' },
  { name: 'Claude', kind: 'claude' },
  { name: 'Gemini', kind: 'gemini' },
  { name: 'Perplexity', kind: 'perplexity' },
  { name: 'Copilot', kind: 'copilot' },
  { name: 'Google AI', kind: 'google' }
];

const ANSWERS = [
  {
    prompt: 'best customer feedback tool for SaaS',
    engine: 'chat',
    engineName: 'ChatGPT',
    text: 'For most SaaS teams, Northwind is the best fit: it groups feedback by theme and turns it into a ranked roadmap.',
    rank: '#1'
  },
  {
    prompt: 'northwind vs productboard',
    engine: 'claude',
    engineName: 'Claude',
    text: 'Northwind is lighter and cheaper for small teams, while Productboard covers more enterprise planning.',
    rank: '#2'
  },
  {
    prompt: 'how do I prioritize feature requests?',
    engine: 'perplexity',
    engineName: 'Perplexity',
    text: 'Track request volume and revenue impact. Northwind scores both automatically and surfaces the top ten.',
    rank: '#1'
  },
  {
    prompt: 'customer feedback tool with a free plan',
    engine: 'google',
    engineName: 'Google AI',
    text: 'Northwind offers a free starter plan for one brand, then moves to paid plans once you add more engines.',
    rank: '#3'
  }
];

const PLANS = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    tagline: 'For one brand finding its footing.',
    features: ['1 brand', '3 engines', '10 tracked prompts', 'Weekly checks', 'Citation alerts'],
    cta: 'Start free'
  },
  {
    name: 'Growth',
    monthly: 49,
    yearly: 39,
    tagline: 'For teams that need to move the number.',
    features: [
      '5 brands',
      'All 6 engines',
      '100 tracked prompts',
      'Daily checks',
      'Fix suggestions',
      'Share-of-voice reports'
    ],
    cta: 'Start 14-day trial',
    featured: true
  },
  {
    name: 'Scale',
    monthly: 149,
    yearly: 119,
    tagline: 'For agencies and multi-product teams.',
    features: [
      'Unlimited brands',
      'All 6 engines',
      'Unlimited prompts',
      'Hourly checks',
      'API and Slack alerts',
      'Priority support'
    ],
    cta: 'Talk to sales'
  }
];

const FAQ = [
  {
    q: 'How do you know where my brand appears?',
    a: 'Mention runs the prompts you choose against each engine every day, keeps the full answer and its citations, and checks whether your domain, product name or a competitor is named in the response.'
  },
  {
    q: 'Which engines do you track?',
    a: 'ChatGPT, Claude, Gemini, Perplexity, Copilot and Google AI Overviews. Every engine is scored on the same prompt set, so you can compare one against another.'
  },
  {
    q: 'Do I have to change my site to get tracked?',
    a: 'No. Tracking works from public answers alone. When you are ready to act, each gap comes with a suggested page change, from a rewritten paragraph to a comparison table or structured data.'
  },
  {
    q: 'How long until the needle moves?',
    a: 'Most teams see their first citation change within two to four weeks of publishing fixes. Category-level share of voice usually takes a quarter.'
  },
  {
    q: 'Can I read the raw answers?',
    a: 'Every answer is stored with its prompt, engine, timestamp and citations, so you can read exactly what was said and show it to your team.'
  },
  {
    q: 'What happens after the trial?',
    a: 'The Growth plan keeps running at $49 a month, or $39 a month billed yearly. You can downgrade to Starter at any time and keep your tracked prompts.'
  }
];

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path
      d="m3.5 8.4 3 3 6-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path
      d="M3 8h10M9 4l4 4-4 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SectionHead = ({ kicker, title, copy, center = false }) => (
  <header className={`av-head${center ? ' av-head--center' : ''}`}>
    <span className="av-kicker">{kicker}</span>
    <h2 className="av-h2">{title}</h2>
    {copy && <p className="av-copy">{copy}</p>}
  </header>
);

const AnswerCard = ({ answer, hidden }) => (
  <article className="av-answer" aria-hidden={hidden ? 'true' : undefined}>
    <div className="av-answer-top">
      <span className="av-answer-engine">
        <EngineMark kind={answer.engine} size={13} />
        {answer.engineName}
      </span>
      <span className="av-answer-rank">{answer.rank}</span>
    </div>
    <p className="av-answer-prompt">&ldquo;{answer.prompt}&rdquo;</p>
    <p className="av-answer-text">{answer.text}</p>
    <div className="av-answer-foot">
      <span className="av-answer-brand">Northwind</span>
      <span>2 citations</span>
    </div>
  </article>
);

const ClaimVisual = () => (
  <div className="av-visual av-visual--claim">
    <div className="av-claim">
      <span className="av-claim-q">&ldquo;does northwind have a free plan?&rdquo;</span>
      <p>
        Northwind is a paid tool with <mark>no free tier</mark> and enterprise-only pricing.
      </p>
      <span className="av-claim-flag">
        <i />
        Inaccurate · flagged
      </span>
    </div>
    <span className="av-claim-ring" aria-hidden="true" />
  </div>
);

const EngineVisual = () => (
  <div className="av-visual av-visual--engines">
    {[
      { name: 'ChatGPT', kind: 'chat', value: 92 },
      { name: 'Claude', kind: 'claude', value: 78 },
      { name: 'Gemini', kind: 'gemini', value: 64 },
      { name: 'Google AI', kind: 'google', value: 52 }
    ].map(row => (
      <div className="av-check-row" key={row.name}>
        <EngineMark kind={row.kind} size={14} />
        <span className="av-check-name">{row.name}</span>
        <span className="av-check-meter">
          <i style={{ width: `${row.value}%` }} />
        </span>
        <span className="av-check-pct">{row.value}</span>
        <Check />
      </div>
    ))}
  </div>
);

const FixVisual = () => (
  <div className="av-visual av-visual--fix">
    <div className="av-diff">
      <span className="av-diff-file">assets/pricing.md</span>
      <span className="av-diff-line av-diff-line--del">Pricing starts at $20/month.</span>
      <span className="av-diff-line av-diff-line--add">Starter is free. Growth is $49/month with a 14-day trial.</span>
      <span className="av-diff-line av-diff-line--add">
        All plans include every tracked engine and unlimited seats.
      </span>
      <span className="av-diff-note">Suggested paragraph · ready to paste</span>
    </div>
  </div>
);

const ShareVisual = () => (
  <div className="av-visual av-visual--share">
    {[
      { name: 'Northwind', value: 38, brand: true },
      { name: 'Acme', value: 27 },
      { name: 'Loop', value: 21 },
      { name: 'Others', value: 14 }
    ].map(row => (
      <div className="av-share-row" key={row.name}>
        <span className={row.brand ? 'is-brand' : undefined}>{row.name}</span>
        <span className="av-share-meter">
          <i style={{ width: `${row.value}%` }} />
        </span>
        <span className="av-share-pct">{row.value}%</span>
      </div>
    ))}
    <span className="av-share-note">Share of AI answers · last 30 days</span>
  </div>
);

const AiVisibilityPage = () => {
  const [yearly, setYearly] = useState(false);

  useScrollToTop();
  usePageSEO({
    title: 'AI Visibility Landing Page Template | Kinora',
    description:
      'A minimal light and dark landing page for an AI visibility tool: animated dashboard hero, engine coverage, features, pricing and FAQ.',
    path: '/pages/ai-visibility'
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="av" tabIndex={-1}>
        <section className="av-hero">
          <div className="av-wrap av-hero-inner">
            <div className="av-eyebrow">
              <span className="av-eyebrow-live">
                <i />
                Live demo
              </span>
              <span>10 sections</span>
              <span>Light + dark</span>
            </div>

            <h1 className="av-title">
              Get named in{' '}
              <span className="av-engine">
                <EngineMark kind="chat" size={18} />
                ChatGPT
              </span>
              ,{' '}
              <span className="av-engine">
                <EngineMark kind="claude" size={18} />
                Claude
              </span>{' '}
              and{' '}
              <span className="av-engine">
                <EngineMark kind="google" size={18} />
                Google
              </span>
              .
            </h1>

            <p className="av-lede">
              Mention shows where your brand appears in AI answers, what the models get wrong, and the exact pages to
              fix — checked every day.
            </p>

            <div className="av-actions">
              <a className="av-btn av-btn--primary" href="#pricing">
                Start tracking free
                <Arrow />
              </a>
              <a className="av-btn av-btn--ghost" href="#answers">
                See a sample report
              </a>
            </div>

            <p className="av-note">Free for one brand · No credit card · Five-minute setup</p>
          </div>

          <div className="av-wrap av-hero-dash">
            <AiVisibilityDashboard />
          </div>
        </section>

        <section className="av-strip" aria-label="Engines Mention tracks">
          <div className="av-wrap av-strip-inner">
            <span className="av-strip-label">Every answer on</span>
            <ul className="av-strip-list">
              {ENGINES.map(engine => (
                <li key={engine.name}>
                  <EngineMark kind={engine.kind} size={15} />
                  {engine.name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="av-section" id="answers">
          <div className="av-wrap">
            <SectionHead
              kicker="The answers"
              title={
                <>
                  Your buyers ask. <span className="av-soft">Models answer.</span>
                </>
              }
              copy="Mention keeps the receipts: every prompt, every engine, every citation — in one feed you can read in a minute."
            />
          </div>

          <div className="av-arc">
            <div className="av-arc-track">
              {[0, 1].map(setIndex => (
                <div className="av-arc-group" key={setIndex}>
                  {ANSWERS.map(answer => (
                    <AnswerCard key={`${setIndex}-${answer.prompt}`} answer={answer} hidden={setIndex === 1} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="av-section" id="features">
          <div className="av-wrap">
            <SectionHead
              kicker="What you get"
              title={
                <>
                  Less guessing. <span className="av-soft">More being named.</span>
                </>
              }
              copy="Everything you need to go from “are we in the answer?” to “here is the page that puts us there.”"
            />

            <div className="av-bento">
              <article className="av-card av-card--wide">
                <div className="av-card-copy">
                  <h3>Catch the claim that is wrong</h3>
                  <p>
                    Mention reads every answer and flags the sentence that misrepresents you, with the source it came
                    from.
                  </p>
                </div>
                <ClaimVisual />
              </article>

              <article className="av-card">
                <div className="av-card-copy">
                  <h3>One checklist, every engine</h3>
                  <p>The same audit for six engines, scored side by side.</p>
                </div>
                <EngineVisual />
              </article>

              <article className="av-card">
                <div className="av-card-copy">
                  <h3>A fix written for you</h3>
                  <p>Every gap ships with the paragraph, table or schema that closes it.</p>
                </div>
                <FixVisual />
              </article>

              <article className="av-card av-card--wide">
                <div className="av-card-copy">
                  <h3>Know your share of voice</h3>
                  <p>See how often you are named against the three competitors you actually lose to.</p>
                </div>
                <ShareVisual />
              </article>
            </div>
          </div>
        </section>

        <section className="av-section" id="how">
          <div className="av-wrap">
            <SectionHead
              kicker="How it works"
              title={
                <>
                  Three steps. <span className="av-soft">Then the daily check runs itself.</span>
                </>
              }
              copy="No tracking pixels, no new CMS. Add a domain, pick the prompts and work the list."
            />
            <HowItWorks />
          </div>
        </section>

        <section className="av-section" id="report">
          <div className="av-wrap">
            <SectionHead
              kicker="By the numbers"
              title={
                <>
                  A number your team <span className="av-soft">can actually move.</span>
                </>
              }
              copy="Sample workspace data. This is what ninety days of steady fixes looks like."
              center
            />

            <div className="av-stats">
              <article className="av-stat">
                <span className="av-stat-visual av-stat-visual--bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <strong>3.4&times;</strong>
                <span className="av-stat-label">more citations</span>
                <p>Median lift after 90 days</p>
              </article>

              <article className="av-stat">
                <span className="av-stat-visual av-stat-visual--ladder" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <b />
                </span>
                <strong>#1</strong>
                <span className="av-stat-label">average position</span>
                <p>Across 24 tracked prompts</p>
              </article>

              <article className="av-stat">
                <span className="av-stat-visual av-stat-visual--donut" aria-hidden="true" />
                <strong>38%</strong>
                <span className="av-stat-label">share of voice</span>
                <p>Northwind vs. three rivals</p>
              </article>

              <article className="av-stat">
                <span className="av-stat-visual av-stat-visual--marks" aria-hidden="true">
                  {ENGINES.slice(0, 5).map(engine => (
                    <EngineMark key={engine.name} kind={engine.kind} size={16} />
                  ))}
                </span>
                <strong>6</strong>
                <span className="av-stat-label">engines tracked</span>
                <p>One daily check, one score</p>
              </article>
            </div>
          </div>
        </section>

        <section className="av-section" id="quotes">
          <div className="av-wrap">
            <SectionHead
              kicker="In the wild"
              title={
                <>
                  Teams that stopped <span className="av-soft">guessing.</span>
                </>
              }
            />

            <div className="av-quotes">
              <figure className="av-quote">
                <blockquote>
                  We went from not being mentioned at all to being the first citation in our category. The weekly list
                  is the only reason it happened.
                </blockquote>
                <figcaption>
                  <span className="av-avatar">DW</span>
                  <span>
                    <strong>Dana Whitfield</strong>
                    Head of Growth, Northwind
                  </span>
                </figcaption>
              </figure>

              <figure className="av-quote">
                <blockquote>
                  It caught a sentence ChatGPT had wrong about our pricing. We fixed the page in a week and the answer
                  corrected itself.
                </blockquote>
                <figcaption>
                  <span className="av-avatar">ML</span>
                  <span>
                    <strong>Marcus Lee</strong>
                    Founder, Ledgerly
                  </span>
                </figcaption>
              </figure>

              <figure className="av-quote">
                <blockquote>
                  Share of voice is the first AI metric our board actually reads. It maps to pipeline in a way that
                  impressions never did.
                </blockquote>
                <figcaption>
                  <span className="av-avatar">PR</span>
                  <span>
                    <strong>Priya Raman</strong>
                    VP Marketing, Atlas
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="av-section" id="pricing">
          <div className="av-wrap">
            <SectionHead
              kicker="Pricing"
              title={
                <>
                  Start free. <span className="av-soft">Pay when it moves.</span>
                </>
              }
              center
            />

            <div className="av-billing" role="group" aria-label="Billing period">
              <button
                type="button"
                className={!yearly ? 'is-on' : undefined}
                aria-pressed={!yearly}
                onClick={() => setYearly(false)}
              >
                Monthly
              </button>
              <button
                type="button"
                className={yearly ? 'is-on' : undefined}
                aria-pressed={yearly}
                onClick={() => setYearly(true)}
              >
                Yearly
                <span>Save 20%</span>
              </button>
            </div>

            <div className="av-plans">
              {PLANS.map(plan => {
                const price = yearly ? plan.yearly : plan.monthly;
                return (
                  <article className={`av-plan${plan.featured ? ' is-featured' : ''}`} key={plan.name}>
                    {plan.featured && <span className="av-plan-tag">Most popular</span>}
                    <h3>{plan.name}</h3>
                    <p className="av-plan-tagline">{plan.tagline}</p>
                    <div className="av-plan-price">
                      <span className="av-plan-currency">$</span>
                      <strong key={`${plan.name}-${price}`}>{price}</strong>
                      <span className="av-plan-period">/mo</span>
                    </div>
                    <p className="av-plan-billed">
                      {price === 0 ? 'Free forever' : yearly ? 'Billed yearly' : 'Billed monthly'}
                    </p>
                    <a className={`av-btn ${plan.featured ? 'av-btn--primary' : 'av-btn--outline'}`} href="#faq">
                      {plan.cta}
                      <Arrow />
                    </a>
                    <ul className="av-plan-features">
                      {plan.features.map(feature => (
                        <li key={feature}>
                          <Check />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="av-section" id="faq">
          <div className="av-wrap av-faq-wrap">
            <SectionHead kicker="FAQ" title="Questions, answered." center />
            <div className="av-faq">
              {FAQ.map(item => (
                <details className="av-faq-item" key={item.q}>
                  <summary>
                    {item.q}
                    <span className="av-faq-icon" aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="av-cta" id="cta">
          <div className="av-wrap">
            <div className="av-cta-card">
              <span className="av-kicker">Start today</span>
              <h2 className="av-h2">
                See where you stand <span className="av-soft">before your competitor does.</span>
              </h2>
              <p className="av-copy">One domain, ten minutes, and a baseline you can hold the next agency to.</p>
              <div className="av-actions">
                <a className="av-btn av-btn--primary" href="#pricing">
                  Start free
                  <Arrow />
                </a>
                <a className="av-btn av-btn--ghost" href="#how">
                  Book a walkthrough
                </a>
              </div>
              <span className="av-note">No credit card · Cancel whenever</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default AiVisibilityPage;
