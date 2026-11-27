import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { FiArrowRight } from 'react-icons/fi';
import { useColorModeValue } from '../../setup/color-mode';
import { LOOK, presetProps } from '../../../demo/Backgrounds/presets/GradientWaves';
import useNearOnce from '../../../hooks/useNearOnce';
import './CTA.css';

const GradientWaves = lazy(() => import('../../../content/Backgrounds/GradientWaves/GradientWaves'));

const CTA = () => {
  const prefersReducedMotion = useReducedMotion();
  const light = useColorModeValue(true, false);
  const [nearRef, near] = useNearOnce();
  const lite = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-lite');

  return (
    <div className="ln-cta-card" ref={nearRef}>
      {near && !prefersReducedMotion && (
        <div className="ln-cta-bg" aria-hidden="true">
          <Suspense fallback={null}>
            <GradientWaves
              {...presetProps('dusk', { light, defaults: LOOK })}
              tilt={58}
              dpr={lite ? 0.75 : 1.25}
              quality={lite ? 'low' : 'medium'}
              intro
            />
          </Suspense>
        </div>
      )}
      <h2 className="ln-cta-headline">Build something people remember.</h2>

      <p className="ln-cta-sub">
        Every component is open source, ready to copy into your project and yours to tune. Pick one and start building.
      </p>

      <div className="ln-cta-buttons">
        <Link to="/get-started/index" className="ln-cta-btn ln-cta-btn--primary">
          Browse free components <FiArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
};

export default CTA;
