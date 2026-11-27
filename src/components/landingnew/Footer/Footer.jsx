import { Link } from 'react-router-dom';
import KinoraLogo from '../../../assets/logos/kinora-logo.svg';
import FooterWaves from './FooterWaves';
import './Footer.css';

const Footer = ({ wide = false, lead = null }) => (
  <footer className={`ln-footer${wide ? ' ln-footer--wide' : ''}${lead ? ' ln-footer--lead' : ''}`}>
    <div className="ln-footer-inner">
      <div className="ln-footer-card">
        {lead}
        <div className="ln-footer-top">
          <div className="ln-footer-brand">
            <Link to="/" aria-label="Kinora home">
              <img className="ln-footer-logo" src={KinoraLogo} alt="Kinora" width="180" height="36" />
            </Link>
            <p>
              Animated React components.
              <br />
              Open source. Fully customizable.
            </p>
          </div>

          <nav className="ln-footer-nav" aria-label="Footer">
            <div className="ln-footer-col">
              <span className="ln-footer-col-title">Community</span>
              <a href="https://github.com/kinora-ui/kinora" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
            <div className="ln-footer-col">
              <span className="ln-footer-col-title">Product</span>
              <Link to="/get-started/introduction">Docs</Link>
              <Link to="/get-started/index">Components</Link>
              <Link to="/showcase">Showcase</Link>
              <Link to="/pages/ai-visibility">Pages</Link>
              <Link to="/sponsors">Sponsors</Link>
            </div>
          </nav>

          <div className="ln-footer-legal">
            <span>© {new Date().getFullYear()} Kinora</span>
            <a href="https://kinora.dev" target="_blank" rel="noopener noreferrer">
              kinora.dev
            </a>
            <a
              href="https://github.com/kinora-ui/kinora/blob/main/LICENSE.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              License
            </a>
          </div>
        </div>

        <FooterWaves />
      </div>
    </div>
  </footer>
);

export default Footer;
