import useScrollToTop from '../hooks/useScrollToTop';
import usePageSEO from '../hooks/usePageSEO';
import Navbar from '../components/landingnew/Navbar/Navbar';
import Footer from '../components/landingnew/Footer/Footer';
import { SponsorGrid } from '../components/landingnew/Sponsors/Sponsors';
import { hasSponsors, SPONSOR_CONTACT_URL } from '../constants/Sponsors';

import '../css/site-page.css';
import '../css/sponsors-page.css';

const SponsorsPage = () => {
  useScrollToTop();
  usePageSEO({
    title: 'Kinora - Sponsors',
    description:
      'Sponsors keep Kinora free and open source. Meet the teams supporting the components, and see how to support the project.',
    path: '/sponsors'
  });

  return (
    <>
      <Navbar showDocs />
      <main id="main-content" className="pg spx" tabIndex={-1}>
        <div className="pg-inner">
          <header className="pg-head">
            <h1 className="pg-title">Sponsors</h1>
            <p className="pg-sub">
              Kinora is free and open source. Sponsors are what keep every component free to use, and keep new ones
              shipping.
            </p>
          </header>

          <section className="pg-section">
            <div className="pg-section-head">
              <h2 className="pg-section-title">Current sponsors</h2>
            </div>
            {hasSponsors() ? (
              <SponsorGrid detailed />
            ) : (
              <div className="pg-tile spx-empty">
                <h3 className="spx-contact-title">No sponsors yet</h3>
                <p className="spx-contact-sub">
                  This page is ready for the first ones. Add entries to <code>src/constants/Sponsors.js</code> and they
                  appear here and on the landing page, in their tier.
                </p>
              </div>
            )}
          </section>

          <section className="pg-section">
            <div className="pg-tile spx-contact-well">
              <div>
                <h2 className="spx-contact-title">Become a sponsor</h2>
                <p className="spx-contact-sub">
                  Sponsorships keep the whole catalogue free and pay for the work behind it. Diamond, Platinum and
                  Silver placements are available here and on the landing page. Tell us about your team and we will work
                  out the details.
                </p>
              </div>
              <a className="pg-btn pg-btn-primary" href={SPONSOR_CONTACT_URL} target="_blank" rel="noopener noreferrer">
                Get in touch
              </a>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default SponsorsPage;
