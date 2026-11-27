import useScrollToTop from '../hooks/useScrollToTop';
import usePageSEO from '../hooks/usePageSEO';
import Navbar from '../components/landingnew/Navbar/Navbar';
import Footer from '../components/landingnew/Footer/Footer';
import '../css/studio-page.css';

const CLIENTS = ['Kestrel', 'Fieldnote', 'Sonder', 'Parcel', 'Loom & Line', 'Atlas Health'];

const PROJECTS = [
  {
    name: 'Kestrel',
    type: 'Brand and site · Climate insurance',
    year: '2025',
    mark: 'K',
    cover: 'rings',
    span: 'wide',
    brief: 'A category nobody understood, and a site that read like a policy document.',
    outcome:
      'A new name architecture, a warmer identity, and a page that explains the product in one scroll. Demo requests tripled in the first quarter.'
  },
  {
    name: 'Fieldnote',
    type: 'Product design · Research tools',
    year: '2025',
    mark: 'F',
    cover: 'grid',
    span: 'narrow',
    brief: 'A research tool with powerful features and an interface only its makers could love.',
    outcome:
      'We cut the product down to one loop, rebuilt the navigation and shipped a component library. Activation went from 31% to 58%.'
  },
  {
    name: 'Sonder',
    type: 'Identity and packaging · Specialty coffee',
    year: '2024',
    mark: 'S',
    cover: 'type',
    span: 'narrow',
    brief: 'A roaster with beautiful beans, three logos and no shelf presence.',
    outcome:
      'One wordmark, a warm palette and a packaging system that scales to twelve origins without new design work for each bag.'
  },
  {
    name: 'Parcel',
    type: 'Checkout redesign · Logistics',
    year: '2024',
    mark: 'P',
    cover: 'bars',
    span: 'wide',
    brief: 'A checkout that lost a third of its users between the cart and the card form.',
    outcome:
      'We rebuilt the flow around one decision per screen. Completion rose 22%, and support tickets about failed payments halved.'
  }
];

const SERVICES = [
  {
    title: 'Brand systems',
    copy: 'Positioning, naming, identity, type and the rules that keep it together long after launch.',
    tags: ['Strategy', 'Identity', 'Guidelines']
  },
  {
    title: 'Product design',
    copy: 'Flows, interfaces and prototypes that survive contact with engineering and real data.',
    tags: ['UX', 'UI', 'Design systems']
  },
  {
    title: 'Front-end build',
    copy: 'React front-ends, marketing sites and the component library that ships with them.',
    tags: ['React', 'Next.js', 'CMS']
  }
];

const PROCESS = [
  {
    week: 'Week 1',
    title: 'Scope',
    copy: 'A two-hour workshop and a one-page brief. We agree on what ships and what waits.'
  },
  {
    week: 'Weeks 2–3',
    title: 'Design',
    copy: 'Two directions, one chosen, then the whole system: type, colour, components and copy.'
  },
  {
    week: 'Weeks 3–5',
    title: 'Build',
    copy: 'A React front-end with a CMS, analytics and a handover your team can actually run.'
  },
  {
    week: 'After',
    title: 'Support',
    copy: 'A monthly retainer for the fixes and the next ideas. Pause whenever you need to.'
  }
];

const PACKAGES = [
  {
    name: 'Sprint',
    from: 'from',
    price: '€6,000',
    unit: 'fixed',
    note: 'One focused problem in two weeks.',
    features: ['Audit or brand exploration', 'Two design directions', 'Clickable prototype', 'Written handoff'],
    cta: 'Book a sprint'
  },
  {
    name: 'Studio',
    from: 'from',
    price: '€14,000',
    unit: 'fixed',
    note: 'Brand and site, designed and built.',
    features: [
      'Positioning and identity',
      '5–8 page marketing site',
      'React build and CMS',
      'Analytics and SEO basics',
      '30 days of support'
    ],
    cta: 'Start a project',
    featured: true,
    tag: 'Most booked'
  },
  {
    name: 'Partner',
    price: '€2,800',
    unit: '/mo',
    note: 'A design and dev team on call.',
    features: ['Monthly design hours', 'Front-end support', 'Design system upkeep', 'Weekly call', 'Pause anytime'],
    cta: 'Ask about partner'
  }
];

const QUOTES = [
  {
    lead: true,
    text: 'They rebuilt the brand, the marketing site and the product UI in one system. It is the first time our site and app feel like the same company.',
    name: 'Lena Kovač',
    role: 'COO, Kestrel',
    initials: 'LK'
  },
  {
    text: 'The whole project took five weeks and shipped on the day they said it would.',
    name: 'Ruben Silva',
    role: 'Founder, Fieldnote',
    initials: 'RS'
  },
  {
    text: 'Half design studio, half engineering team. That is the whole pitch, and it works.',
    name: 'Amara Diallo',
    role: 'Head of Product, Parcel',
    initials: 'AD'
  }
];

const TEAM = [
  { name: 'Mara Lindqvist', role: 'Founder · Design', initials: 'ML' },
  { name: 'Theo Bass', role: 'Engineering · Front-end', initials: 'TB' },
  { name: 'Ini Okon', role: 'Brand · Art direction', initials: 'IO' },
  { name: 'Sam Wu', role: 'Product · Design systems', initials: 'SW' }
];

const Mail = 'hello@halden.studio';

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path
      d="M4 12 12 4M5.5 4H12v6.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SectionHead = ({ index, label, title, copy }) => (
  <header className="st-head">
    <div className="st-head-meta">
      <span>{index}</span>
      <span>{label}</span>
    </div>
    <div className="st-head-main">
      <h2 className="st-h2">{title}</h2>
      {copy && <p className="st-copy">{copy}</p>}
    </div>
  </header>
);

const StudioPage = () => {
  useScrollToTop();
  usePageSEO({
    title: 'Design & Development Studio Template | Kinora',
    description:
      'A warm, editorial landing page template for design and development studios: work, services, process, packages and contact.',
    path: '/pages/studio'
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="st" tabIndex={-1}>
        <section className="st-hero">
          <div className="st-wrap st-hero-inner">
            <div className="st-hero-copy">
              <div className="st-eyebrow">
                <span className="st-eyebrow-live">
                  <i />
                  Live demo
                </span>
                <span>Studio template</span>
                <span>9 sections</span>
              </div>

              <p className="st-studio">
                <span>
                  Halden<sup>®</sup>
                </span>
                Independent design &amp; development studio, Lisbon
              </p>

              <h1 className="st-title">
                We design it.
                <br />
                Then we <em>write the code.</em>
              </h1>

              <p className="st-lede">
                Halden is a six-person studio. We take products from a rough idea to a shipped interface — brand,
                product and front-end under one roof.
              </p>

              <div className="st-actions">
                <a className="st-btn st-btn--primary" href={`mailto:${Mail}`}>
                  Start a project
                  <Arrow />
                </a>
                <a className="st-btn st-btn--ghost" href="#work">
                  See selected work
                </a>
              </div>

              <p className="st-note">Booking projects for Q3 2026 · Working worldwide</p>
            </div>

            <div className="st-hero-art">
              <div className="st-art-main">
                <div className="st-art-cover">
                  <span className="st-art-no">N°04</span>
                  <span className="st-art-caption">Selected work — Kestrel, 2025</span>
                </div>
              </div>

              <div className="st-art-card st-art-card--availability">
                <span className="st-art-dot" aria-hidden="true" />
                <span>Now booking</span>
                <strong>2 project slots</strong>
              </div>

              <div className="st-art-card st-art-card--stats">
                <span>Since 2014</span>
                <strong>42 products shipped</strong>
                <span>Brand, product, front-end</span>
              </div>

              <span className="st-art-badge">EST. 2014 · LISBON</span>
            </div>
          </div>
        </section>

        <section className="st-clients" aria-label="Selected clients">
          <div className="st-wrap st-clients-inner">
            <span className="st-clients-label">Selected clients</span>
            <ul className="st-clients-list">
              {CLIENTS.map(client => (
                <li key={client}>{client}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="st-section" id="work">
          <div className="st-wrap">
            <SectionHead
              index="01"
              label="Selected work"
              title={
                <>
                  A few things we made <span className="st-soft">and still like.</span>
                </>
              }
              copy="Four projects from the last two years. Open one for the short version — brief, work and what it changed."
            />

            <div className="st-work-grid">
              {PROJECTS.map(project => (
                <details className={`st-work st-work--${project.span}`} key={project.name}>
                  <summary>
                    <span className={`st-cover st-cover--${project.cover}`}>
                      <span className="st-cover-mark">{project.mark}</span>
                      <span className="st-cover-year">{project.year}</span>
                    </span>
                    <span className="st-work-info">
                      <span>
                        <span className="st-work-name">{project.name}</span>
                        <span className="st-work-type">{project.type}</span>
                      </span>
                      <span className="st-work-toggle" aria-hidden="true" />
                    </span>
                  </summary>
                  <div className="st-work-body">
                    <p>
                      <span>Brief</span>
                      {project.brief}
                    </p>
                    <p>
                      <span>Outcome</span>
                      {project.outcome}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="st-section" id="services">
          <div className="st-wrap">
            <SectionHead
              index="02"
              label="What we do"
              title={
                <>
                  Brand, product and front-end. <span className="st-soft">One team, one system.</span>
                </>
              }
              copy="We do not hand off between strategy, design and build. The people who draw it are the people who ship it."
            />

            <div className="st-services">
              {SERVICES.map((service, index) => (
                <article className="st-service" key={service.title}>
                  <span className="st-service-num">{String(index + 1).padStart(2, '0')}</span>
                  <div className="st-service-main">
                    <h3>{service.title}</h3>
                    <p>{service.copy}</p>
                  </div>
                  <ul className="st-service-tags">
                    {service.tags.map(tag => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="st-section" id="process">
          <div className="st-wrap">
            <SectionHead
              index="03"
              label="How it runs"
              title={
                <>
                  A small team, <span className="st-soft">a weekly rhythm.</span>
                </>
              }
              copy="Most projects take four to six weeks. You get a fixed team, a written scope and a demo every Friday."
            />

            <ol className="st-process">
              {PROCESS.map(step => (
                <li key={step.title}>
                  <span className="st-process-week">{step.week}</span>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="st-section" id="packages">
          <div className="st-wrap">
            <SectionHead
              index="04"
              label="Packages"
              title={
                <>
                  Fixed scope. <span className="st-soft">Fixed price.</span>
                </>
              }
              copy="Three ways to work with us. Every one starts with a 20-minute call and a written estimate."
            />

            <div className="st-packs">
              {PACKAGES.map(plan => (
                <article className={`st-pack${plan.featured ? ' is-featured' : ''}`} key={plan.name}>
                  {plan.tag && <span className="st-pack-tag">{plan.tag}</span>}
                  <h3>{plan.name}</h3>
                  <p className="st-pack-note">{plan.note}</p>
                  <div className="st-pack-price">
                    {plan.from && <span>{plan.from}</span>}
                    <strong>{plan.price}</strong>
                    <small>{plan.unit}</small>
                  </div>
                  <a className="st-btn st-btn--pack" href={`mailto:${Mail}`}>
                    {plan.cta}
                    <Arrow />
                  </a>
                  <ul className="st-pack-features">
                    {plan.features.map(feature => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <p className="st-packs-note">Written estimate before we start · 50% to book, 50% on launch</p>
          </div>
        </section>

        <section className="st-section" id="quotes">
          <div className="st-wrap">
            <SectionHead
              index="05"
              label="Words"
              title={
                <>
                  The part where <span className="st-soft">clients talk.</span>
                </>
              }
            />

            <div className="st-quotes">
              {QUOTES.map(quote => (
                <figure className={`st-quote${quote.lead ? ' st-quote--lead' : ''}`} key={quote.name}>
                  <blockquote>{quote.text}</blockquote>
                  <figcaption>
                    <span className="st-avatar">{quote.initials}</span>
                    <span>
                      <strong>{quote.name}</strong>
                      <span className="st-quote-role">{quote.role}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="st-section" id="studio">
          <div className="st-wrap">
            <SectionHead
              index="06"
              label="The studio"
              title={
                <>
                  A small studio, <span className="st-soft">on purpose.</span>
                </>
              }
            />

            <div className="st-about">
              <div className="st-about-copy">
                <p>
                  Halden is six people in one room in Lisbon. No account layer, no juniors hidden behind a deck. The
                  founders are on every project until it ships, and we keep two projects running at a time so nobody is
                  the fifth priority.
                </p>
                <p>
                  We work in the open: a shared board, a Friday demo and a repo you can read. If something is slipping,
                  you hear it the same week.
                </p>

                <div className="st-about-stats">
                  <span>
                    <strong>11</strong>
                    years
                  </span>
                  <span>
                    <strong>42</strong>
                    launches
                  </span>
                  <span>
                    <strong>6</strong>
                    people
                  </span>
                </div>
              </div>

              <div className="st-team">
                {TEAM.map(person => (
                  <div className="st-person" key={person.name}>
                    <span className="st-person-avatar">{person.initials}</span>
                    <span>
                      <strong>{person.name}</strong>
                      <span className="st-person-role">{person.role}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="st-contact" id="contact">
          <div className="st-wrap">
            <div className="st-contact-inner">
              <span className="st-contact-kicker">Start a project</span>
              <h2 className="st-h2 st-contact-title">
                Have something <span className="st-soft">in mind?</span>
              </h2>
              <p className="st-copy">
                Tell us what you are building. We reply within two working days with a rough shape, a scope and a price
                — no deck, no discovery invoice.
              </p>
              <div className="st-actions">
                <a className="st-btn st-btn--primary" href={`mailto:${Mail}`}>
                  {Mail}
                  <Arrow />
                </a>
                <a className="st-btn st-btn--ghost" href="#packages">
                  See packages
                </a>
              </div>
              <span className="st-note">Currently booking Q3 2026 · Two project slots left</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default StudioPage;
