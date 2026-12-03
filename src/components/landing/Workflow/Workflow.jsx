import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { useColorMode } from '../../setup/color-mode';
import { TOTAL_COMPONENTS } from '../../../constants/Categories';
import SplitText from '../../../content/TextAnimations/SplitText/SplitText';
import BlurText from '../../../content/TextAnimations/BlurText/BlurText';
import Stepper from '../../../content/Components/Stepper/Stepper';
import CopyButton from '../../../content/Micro/CopyButton/CopyButton';
import './Workflow.css';

const INSTALL = 'npx shadcn@latest add @kinora/Aurora-TS-TW';

const POINTS = ['No wrapper library to install', 'Plain JSX and CSS you can edit', 'JS or TS, CSS or Tailwind'];

const Workflow = () => {
  const { resolvedTheme } = useColorMode();
  const light = resolvedTheme === 'light';

  return (
    <section className="lnlw" aria-label="One command. The code is yours.">
      <div className="lnlw-inner">
        <div className="lnlw-copy">
          <p className="ln-section-eyebrow">Getting started</p>
          <SplitText
            tag="h2"
            className="lnlw-title"
            text="One command. The code is yours."
            splitType="words"
            effect="rise"
            mask
            trigger="view"
            delay={55}
            duration={0.9}
            textAlign="left"
          />
          <BlurText
            className="lnlw-sub"
            text="The CLI copies the component's source straight into your Vite, Next.js, Astro or Remix project. No runtime dependency, nothing to lock you in."
            animateBy="words"
            effect="blur"
            direction="bottom"
            trigger="view"
            delay={16}
            blur={6}
            distance={12}
          />
          <ul className="lnlw-points">
            {POINTS.map(point => (
              <li key={point} className="lnlw-point">
                <FiCheck size={14} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <Link to="/get-started/installation" className="lnlw-link">
            Read the installation guide
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={1.9} />
          </Link>
        </div>

        <div className="lnlw-stepper">
          <Stepper
            theme={light ? 'light' : 'dark'}
            accentColor="#a855f7"
            width={500}
            frame
            radius={22}
            indicator="numbers"
            backButtonText="Back"
            nextButtonText="Next"
            completeButtonText="Done"
          >
            <div className="lnlw-step">
              <h3>Pick a component</h3>
              <p>
                Browse {TOTAL_COMPONENTS} live demos with controls. Every component ships in four flavors — JavaScript
                or TypeScript, styled with CSS or Tailwind.
              </p>
            </div>
            <div className="lnlw-step">
              <h3>Run one command</h3>
              <p>The registry copies the source files into your project and installs only what the component needs.</p>
              <div className="lnlw-command">
                <code>{INSTALL}</code>
                <CopyButton value={INSTALL} label="Copy" copiedLabel="Copied" size="sm" dark={!light} />
              </div>
            </div>
            <div className="lnlw-step">
              <h3>Make it yours</h3>
              <p>
                Open the file, change the props, delete the parts you do not need. There is no layer between your code
                and the browser.
              </p>
              <Link to="/get-started/index" className="lnlw-step-link">
                Browse the catalogue
                <FiArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </Stepper>
        </div>
      </div>
    </section>
  );
};

export default Workflow;
