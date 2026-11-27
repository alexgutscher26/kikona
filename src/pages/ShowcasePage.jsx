import useScrollToTop from '../hooks/useScrollToTop';
import usePageSEO from '../hooks/usePageSEO';
import Navbar from '../components/landingnew/Navbar/Navbar';
import Footer from '../components/landingnew/Footer/Footer';
import DotField from '../components/landingnew/Hero/DotField';
import { SHOWCASE_ITEMS } from '../constants/Showcase';
import { FaArrowRight } from 'react-icons/fa6';

import '../css/showcase.css';

const ShowcasePage = () => {
  useScrollToTop();
  usePageSEO({
    title: 'Kinora - Showcase',
    description: 'See how developers around the world are using Kinora components in their projects.',
    path: '/showcase'
  });

  return (
    <>
      <Navbar showDocs />
      <div className="showcase-dotfield">
        <DotField sparkle waveAmplitude={5} dotRadius={2} />
      </div>
      <main id="main-content" className="showcase-page" tabIndex={-1}>
        <div className="showcase-header">
          <div className="showcase-header-left">
            <h1 className="showcase-title">Showcase</h1>
            <p className="showcase-subtitle">See how developers around the world are using Kinora in their projects.</p>
          </div>
          <a
            href="https://github.com/kinora-ui/kinora/issues/new?template=3-showcase-submission.yml"
            target="_blank"
            rel="noreferrer"
            className="showcase-submit-btn"
          >
            Submit Your Project <FaArrowRight size={12} />
          </a>
        </div>

        <div className="showcase-grid">
          {SHOWCASE_ITEMS.map(item => (
            <a href={item.url} rel="noreferrer" target="_blank" className="showcase-card" key={item.url}>
              <div className="showcase-card-media">
                <img
                  className="showcase-card-img"
                  src={item.image}
                  alt={`Showcase website by ${item.name || 'Anonymous'}`}
                  loading="lazy"
                />
              </div>
              <div className="showcase-card-info">
                <span className="showcase-card-name">{item.name || 'Anonymous'}</span>
                <span className="showcase-card-using">{item.using}</span>
              </div>
            </a>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ShowcasePage;
