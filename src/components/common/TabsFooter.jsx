import { AiFillHeart } from 'react-icons/ai';
import FadeContent from '../../content/Animations/FadeContent/FadeContent';

const DemoFooter = () => {
  return (
    <FadeContent blur className="preview-footer">
      <p className="footer-description" style={{ opacity: 0.8 }}>
        Created with
        <AiFillHeart className="footer-heart" aria-hidden="true" />
        by{' '}
        <a href="https://x.com/kinora" target="_blank" className="footer-creator-link cursor-target">
          Kinora
        </a>
      </p>
    </FadeContent>
  );
};

export default DemoFooter;
