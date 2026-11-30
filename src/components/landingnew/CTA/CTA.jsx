import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { FiArrowRight } from 'react-icons/fi';
import { useColorModeValue } from '../../setup/color-mode';
import GradientText from '../../../content/TextAnimations/GradientText/GradientText';
import StarBorder from '../../../content/Animations/StarBorder/StarBorder';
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
      <h2 className="ln-cta-headline">
        <GradientText
          colors={light ? ['#7c3aed', '#db2777', '#2563eb', '#7c3aed'] : ['#c4b5fd', '#f0abfc', '#93c5fd', '#c4b5fd']}
          variant="linear"
          animationSpeed={6}
          angle={110}
          scale={2.4}
          glow={0.25}
        >
          Build something people remember.
        </GradientText>
      </h2>

      <p className="ln-cta-sub">
        Every component is open source, ready to copy into your project and yours to tune. Pick one and start building.
      </p>

      <div className="ln-cta-buttons">
        <StarBorder
          as={Link}
          to="/get-started/index"
          className="ln-cta-star"
          theme={light ? 'light' : 'dark'}
          color="#c084fc"
          trailColor="#f0abfc"
          radius={10}
          thickness={1.2}
          trailLength={0.4}
          glow={0.7}
        >
          Browse free components <FiArrowRight size={15} />
        </StarBorder>
      </div>
    </div>
  );
};

export default CTA;
