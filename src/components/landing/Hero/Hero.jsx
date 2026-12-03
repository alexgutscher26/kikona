import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { useColorMode } from '../../setup/color-mode';
import { TOTAL_COMPONENTS } from '../../../constants/Categories';
import SplitText from '../../../content/TextAnimations/SplitText/SplitText';
import GradientText from '../../../content/TextAnimations/GradientText/GradientText';
import BlurText from '../../../content/TextAnimations/BlurText/BlurText';
import CountUp from '../../../content/TextAnimations/CountUp/CountUp';
import StarBorder from '../../../content/Animations/StarBorder/StarBorder';
import CopyButton from '../../../content/Micro/CopyButton/CopyButton';
import SpotlightCard from '../../../content/Components/SpotlightCard/SpotlightCard';
import './Hero.css';

const Silk = lazy(() => import('../../../content/Backgrounds/Silk/Silk'));

const INSTALL = 'npx shadcn@latest add @kinora/SplitText-TS-TW';
const PANEL_INSTALL = 'npx shadcn@latest add @kinora/GradientText-TS-TW';

const ACCENTS = {
  dark: ['#c4b5fd', '#f0abfc', '#93c5fd', '#c4b5fd'],
  light: ['#7c3aed', '#db2777', '#2563eb', '#7c3aed']
};

const CHIPS = ['SplitText', 'GradientText', 'BlurText', 'StarBorder', 'SpotlightCard'];

const LEDE =
  'Animated backgrounds, text effects and interface details for React. Tune them yourself, or hand them to your agent.';

const PROOF = ['4 flavours', 'No runtime dependency', 'MIT + Commons Clause'];

const Hero = ({ ready }) => {
  const { resolvedTheme } = useColorMode();
  const light = resolvedTheme === 'light';
  const colors = ACCENTS[light ? 'light' : 'dark'];

  return (
    <section className="lnlh" aria-labelledby="lnlh-title">
      <div className="lnlh-bg" aria-hidden="true">
        <Suspense fallback={null}>
          <Silk
            speed={light ? 2.2 : 3}
            scale={1.1}
            color={light ? '#efe4ff' : '#2a1c3d'}
            sheenColor={light ? '#ffffff' : '#c4b5fd'}
            noiseIntensity={1.1}
            rotation={light ? 0.08 : 0.24}
            sheen={light ? 0.35 : 0.55}
            depth={light ? 0.28 : 0.62}
            glow={light ? 0.12 : 0.4}
            fade={0.3}
            lightMode={light}
            dpr={1.25}
          />
        </Suspense>
      </div>
      <div className="lnlh-veil" aria-hidden="true" />

      <div className="lnlh-inner">
        <div className="lnlh-copy">
          <p className="lnlh-eyebrow">
            <span className="lnlh-pulse" aria-hidden="true" />
            <span>
              Free &amp; open source ·{' '}
              <CountUp to={TOTAL_COMPONENTS} duration={1.4} trigger={ready ? 'load' : 'view'} /> animated components
            </span>
          </p>

          <h1 className="lnlh-title" id="lnlh-title">
            <span className="lnlh-title-line">
              {ready ? (
                <SplitText
                  tag="span"
                  text="Animated React components for"
                  splitType="words"
                  effect="rise"
                  mask
                  trigger="load"
                  delay={70}
                  duration={1.1}
                  textAlign="left"
                />
              ) : (
                'Animated React components for'
              )}
            </span>
            <span className="lnlh-title-line lnlh-title-line--accent">
              <GradientText colors={colors} variant="flow" scale={2.2} animationSpeed={7} glow={0.35}>
                websites people remember.
              </GradientText>
            </span>
          </h1>

          {ready ? (
            <BlurText
              className="lnlh-lede"
              text={LEDE}
              animateBy="words"
              effect="focus"
              trigger="load"
              delay={26}
              stepDuration={0.45}
              blur={8}
              distance={16}
            />
          ) : (
            <p className="lnlh-lede">{LEDE}</p>
          )}

          <div className="lnlh-actions">
            <StarBorder
              as={Link}
              to="/get-started/index"
              className="lnlh-primary"
              theme={light ? 'light' : 'dark'}
              color="#a855f7"
              trailColor="#f0abfc"
              radius={12}
              thickness={1.2}
              glow={0.7}
              trailLength={0.4}
            >
              Browse components
              <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={1.9} />
            </StarBorder>
            <Link to="/get-started/installation" className="lnlh-ghost">
              Install in one command
            </Link>
          </div>

          <div className="lnlh-install">
            <code title={INSTALL}>{INSTALL}</code>
            <CopyButton value={INSTALL} label="Copy" copiedLabel="Copied" size="sm" dark={!light} />
          </div>

          <ul className="lnlh-proof" aria-label="What you get">
            {PROOF.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="lnlh-stage">
          <SpotlightCard
            className="lnlh-panel"
            theme={light ? 'light' : 'dark'}
            spotlightColor={light ? '#8f36e8' : '#c4b5fd'}
            spotlightSize={340}
            intensity={0.16}
            borderGlow={0.7}
            ambient
          >
            <div className="lnlh-panel-bar">
              <span className="lnlh-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="lnlh-panel-title">LandingPage.jsx</span>
              <span className="lnlh-panel-live">live</span>
            </div>

            <div className="lnlh-panel-body">
              <GradientText
                className="lnlh-panel-word"
                colors={colors}
                variant="linear"
                animationSpeed={6}
                angle={110}
                scale={2.6}
                glow={0.3}
              >
                people remember.
              </GradientText>
              <BlurText
                className="lnlh-panel-text"
                text="Every prop you see is a prop you get."
                animateBy="words"
                effect="tilt"
                direction="bottom"
                trigger="view"
                loop
                loopDelay={2.4}
                delay={90}
                stepDuration={0.4}
              />
              <div className="lnlh-panel-actions">
                <StarBorder
                  as={Link}
                  to="/animations/star-border"
                  theme={light ? 'light' : 'dark'}
                  color="#c084fc"
                  radius={10}
                  thickness={1}
                  glow={0.6}
                >
                  Star Border
                </StarBorder>
                <CopyButton value={PANEL_INSTALL} label="Copy source" copiedLabel="Copied" size="sm" dark={!light} />
              </div>
            </div>

            <ul className="lnlh-panel-chips" aria-label="Components used on this page">
              {CHIPS.map(chip => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          </SpotlightCard>

          <p className="lnlh-stage-note" aria-hidden="true">
            <span /> Built with the library, not around it.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
