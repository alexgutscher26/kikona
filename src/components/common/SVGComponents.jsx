import { useEffect, useRef } from 'react';

let gsapLoad = null;
const loadGsap = () => {
  gsapLoad ??= import('gsap').then(module => module.gsap);
  return gsapLoad;
};

let pumpkinLoad = null;
const loadPumpkin = () => {
  pumpkinLoad ??= import('./pumpkinMorph').then(module => module.createPumpkinMorph);
  return pumpkinLoad;
};

const isHalloween = () => {
  const now = new Date();
  return now.getMonth() === 9 && now.getDate() === 31;
};

const attachPumpkinHover = (svgEl, atomEl) => {
  let morph = null;
  let create = null;
  let disposed = false;

  loadPumpkin().then(factory => {
    create = factory;
  });

  const handleEnter = () => {
    if (!morph && create && !disposed) morph = create(svgEl, atomEl);
    morph?.enter();
  };

  const handleLeave = () => morph?.leave();

  svgEl.addEventListener('mouseenter', handleEnter);
  svgEl.addEventListener('mouseleave', handleLeave);

  return () => {
    disposed = true;
    svgEl.removeEventListener('mouseenter', handleEnter);
    svgEl.removeEventListener('mouseleave', handleLeave);
    morph?.destroy();
  };
};

export const Logo = () => {
  const svgRef = useRef(null);
  const atomRef = useRef(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    const atomEl = atomRef.current;
    if (!svgEl || !atomEl) return;

    if (isHalloween()) return attachPumpkinHover(svgEl, atomEl);

    let hovered = false;
    const animate = () =>
      loadGsap().then(gsap => {
        gsap.set(atomEl, { transformOrigin: 'center center' });
        gsap.to(
          atomEl,
          hovered
            ? { rotation: 20, scale: 0.95, duration: 1, ease: 'elastic.out(1, 0.3)' }
            : { rotation: 0, scale: 1, duration: 1, ease: 'elastic.out(2, 1)' }
        );
      });

    const handleEnter = () => {
      hovered = true;
      animate();
    };

    const handleLeave = () => {
      hovered = false;
      animate();
    };

    svgEl.addEventListener('mouseenter', handleEnter);
    svgEl.addEventListener('mouseleave', handleLeave);

    return () => {
      svgEl.removeEventListener('mouseenter', handleEnter);
      svgEl.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      width="115"
      height="23"
      viewBox="0 0 115 23"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Kinora"
      style={{ cursor: 'pointer' }}
    >
      <path
        ref={atomRef}
        className="atom"
        d="M3 3h4.4v7.1L13.4 3h5.3l-6.9 8.6 7.2 8.4h-5.4l-4.4-6-1.8.9V20H3z"
        fill="currentColor"
      />
      <text
        x="21"
        y="17.4"
        fill="currentColor"
        fontFamily="Geist, Inter, system-ui, sans-serif"
        fontSize="18"
        fontWeight="600"
        letterSpacing="-0.5"
      >
        Kinora
      </text>
    </svg>
  );
};
