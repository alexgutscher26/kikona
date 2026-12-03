import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { useColorMode } from '../../setup/color-mode';
import { toSlug } from '../../../utils/slug';
import useNearOnce from '../../../hooks/useNearOnce';
import { CATEGORIES, TOTAL_COMPONENTS } from '../../../constants/Categories';
import SplitText from '../../../content/TextAnimations/SplitText/SplitText';
import BlurText from '../../../content/TextAnimations/BlurText/BlurText';
import GradientText from '../../../content/TextAnimations/GradientText/GradientText';
import CountUp from '../../../content/TextAnimations/CountUp/CountUp';
import ShinyText from '../../../content/TextAnimations/ShinyText/ShinyText';
import StarBorder from '../../../content/Animations/StarBorder/StarBorder';
import CopyButton from '../../../content/Micro/CopyButton/CopyButton';
import SpotlightCard from '../../../content/Components/SpotlightCard/SpotlightCard';
import './Library.css';

const ShapeGrid = lazy(() => import('../../../content/Backgrounds/ShapeGrid/ShapeGrid'));

const INSTALL = 'npx shadcn@latest add @kinora/ShapeGrid-TS-TW';

const BROWSE = CATEGORIES.filter(category => category.name !== 'Get Started');

const BACKGROUNDS = CATEGORIES.find(category => category.name === 'Backgrounds')?.subcategories.length ?? 0;

const TONES = {
  dark: {
    gradient: ['#c4b5fd', '#f0abfc', '#93c5fd', '#c4b5fd'],
    spotlight: '#c4b5fd',
    shapeLine: '#2c2438',
    shapeHover: '#c4b5fd',
    shine: '#8d8798',
    shineColor: '#ffffff'
  },
  light: {
    gradient: ['#7c3aed', '#db2777', '#2563eb', '#7c3aed'],
    spotlight: '#8f36e8',
    shapeLine: '#e2dced',
    shapeHover: '#8f36e8',
    shine: '#8a8397',
    shineColor: '#18181b'
  }
};

const Tile = ({ name, category, to, wide, background, children }) => (
  <article className={`lnl-tile${wide ? ' lnl-tile--wide' : ''}${background ? ' lnl-tile--bg' : ''}`}>
    <div className="lnl-stage">{children}</div>
    <footer className="lnl-meta">
      <Link to={to} className="lnl-name">
        {name}
      </Link>
      <span className="lnl-cat">{category}</span>
    </footer>
  </article>
);

const Library = () => {
  const { resolvedTheme } = useColorMode();
  const light = resolvedTheme === 'light';
  const tone = TONES[light ? 'light' : 'dark'];
  const theme = light ? 'light' : 'dark';
  const [nearRef, near] = useNearOnce();

  return (
    <section className="lnl" aria-labelledby="lnl-title">
      <div className="lnl-inner">
        <header className="lnl-head">
          <div className="lnl-head-copy">
            <p className="ln-section-eyebrow">The library</p>
            <SplitText
              tag="h2"
              className="lnl-title"
              text="Built with the components it ships."
              splitType="words"
              effect="blur"
              trigger="view"
              delay={45}
              duration={0.9}
              textAlign="left"
            />
          </div>
          <BlurText
            className="lnl-sub"
            text="Every panel below is a live component, not a screenshot. Hover, drag and copy — then take the source."
            animateBy="words"
            effect="blur"
            direction="bottom"
            trigger="view"
            delay={18}
            blur={6}
            distance={14}
          />
        </header>

        <div className="lnl-grid">
          <Tile name="Spotlight Card" category="Components" to="/components/spotlight-card" wide>
            <SpotlightCard
              className="lnl-spot"
              theme={theme}
              spotlightColor={tone.spotlight}
              spotlightSize={260}
              intensity={0.2}
              borderGlow={0.8}
              ambient
            >
              <span className="lnl-spot-kicker">Cursor-aware surface</span>
              <p className="lnl-spot-title">The light follows your pointer — and your keyboard focus.</p>
              <div className="lnl-spot-foot">
                <span className="lnl-spot-key">Tab</span>
                <span className="lnl-spot-hint">focusable</span>
                <span className="lnl-spot-key">Hover</span>
                <span className="lnl-spot-hint">tracks</span>
              </div>
            </SpotlightCard>
          </Tile>

          <Tile name="Gradient Text" category="Text Animations" to="/text-animations/gradient-text">
            <GradientText
              className="lnl-gradient-word"
              colors={tone.gradient}
              variant="flow"
              scale={2.4}
              animationSpeed={6}
              glow={0.3}
            >
              stand out
            </GradientText>
          </Tile>

          <Tile name="Blur Text" category="Text Animations" to="/text-animations/blur-text">
            <BlurText
              className="lnl-blur-word"
              text="Tune it, break it, ship it."
              animateBy="words"
              effect="focus"
              trigger="view"
              loop
              loopDelay={1.8}
              delay={110}
              stepDuration={0.4}
            />
          </Tile>

          <Tile name="Star Border" category="Animations" to="/animations/star-border">
            <StarBorder
              as="button"
              theme={theme}
              color="#a855f7"
              trailColor="#f0abfc"
              radius={12}
              thickness={1.2}
              trailLength={0.5}
              stars={2}
              glow={0.75}
            >
              Hover this border
            </StarBorder>
          </Tile>

          <Tile name="Copy Button" category="Micro" to="/micro/copy-button">
            <div className="lnl-copy">
              <code>@kinora/ShapeGrid</code>
              <CopyButton value={INSTALL} label="Copy command" copiedLabel="Copied" size="sm" dark={!light} />
            </div>
          </Tile>

          <Tile name="Shape Grid" category="Backgrounds" to="/backgrounds/shape-grid" wide background>
            <div className="lnl-bg-art" ref={nearRef} aria-hidden="true">
              {near && (
                <Suspense fallback={null}>
                  <ShapeGrid
                    cellSize={46}
                    speed={0.35}
                    lineColor={tone.shapeLine}
                    hoverColor={tone.shapeHover}
                    glow={0.4}
                    fade={0.85}
                    trail={0.5}
                    dpr={1.2}
                  />
                </Suspense>
              )}
            </div>
            <div className="lnl-bg-copy">
              <ShinyText
                className="lnl-bg-count"
                text={`${BACKGROUNDS} canvas backgrounds`}
                color={tone.shine}
                shineColor={tone.shineColor}
                speed={3}
                shineWidth={55}
              />
              <p>Move across the grid. Every line is drawn on a canvas, tuned with props.</p>
            </div>
          </Tile>

          <Tile name="Count Up" category="Text Animations" to="/text-animations/count-up">
            <div className="lnl-count">
              <CountUp className="lnl-count-value" to={TOTAL_COMPONENTS} duration={2.2} trigger="view" />
              <span>free components</span>
            </div>
          </Tile>
        </div>

        <nav className="lnl-cats" aria-label="Browse components by category">
          <span className="lnl-cats-label">Browse by category</span>
          <ul className="lnl-cats-list">
            {BROWSE.map(category => (
              <li key={category.name}>
                <Link to={`/c/${toSlug(category.name)}`} className="lnl-cat">
                  {category.name}
                  <span className="lnl-cat-count">{category.subcategories.length}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/get-started/index" className="lnl-cat lnl-cat--all">
                All {TOTAL_COMPONENTS} components
                <HugeiconsIcon icon={ArrowRight02Icon} size={13} strokeWidth={1.9} />
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  );
};

export default Library;
