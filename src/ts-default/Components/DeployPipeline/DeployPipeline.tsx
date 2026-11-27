'use client';

import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import './DeployPipeline.css';

export type DeployPipelineIcon = 'git' | 'download' | 'cpu' | 'layers' | 'copy';
export type DeployPipelineGlyph = DeployPipelineIcon | 'sparkle' | 'check' | 'x' | 'arrow' | 'rotate' | 'spinner';
export type DeployPipelineStatus = 'idle' | 'active' | 'done' | 'bypassed' | 'error';

export interface DeployPipelineStep {
  title: string;
  description: string;
  icon?: DeployPipelineIcon;
  log?: string;
}

export interface DeployPipelineProps {
  title?: string;
  subtitle?: string;
  steps?: DeployPipelineStep[];
  speed?: number;
  autoRun?: boolean;
  failAt?: number;
  skipAt?: number;
  closable?: boolean;
  onClose?: () => void;
  onRetry?: () => void;
  width?: number;
  className?: string;
  style?: CSSProperties;
}

const GLYPHS: Record<DeployPipelineGlyph, ReactNode> = {
  sparkle: <path d="M12 3.2l2 5.6 5.6 2-5.6 2-2 5.6-2-5.6-5.6-2 5.6-2z" />,
  git: (
    <>
      <circle cx="6.5" cy="5" r="2.4" />
      <circle cx="6.5" cy="19" r="2.4" />
      <circle cx="17.5" cy="9" r="2.4" />
      <path d="M6.5 7.4v9.2M17.5 11.4a6 6 0 0 1-6 6H8.9" />
    </>
  ),
  download: <path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 20.5h15" />,
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </>
  ),
  layers: <path d="M12 3.5 20.5 8 12 12.5 3.5 8zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />,
  copy: (
    <>
      <rect x="9.5" y="9.5" width="10" height="10" rx="2.2" />
      <path d="M5.2 14.5H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 2 2v.4" />
    </>
  ),
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  arrow: <path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" />,
  rotate: <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />,
  spinner: <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" />
};

const STATUS_TEXT: Record<DeployPipelineStatus, string> = {
  idle: 'Waiting',
  active: 'Running',
  done: 'Completed',
  bypassed: 'Bypassed',
  error: 'Failed'
};

const DEFAULT_STEPS: DeployPipelineStep[] = [
  {
    title: 'Cloning Repository',
    description: 'Fetch latest codebase revision from Git source remote.',
    icon: 'git'
  },
  {
    title: 'Installing Dependencies',
    description: 'Run package setup scripts and verify security signatures.',
    icon: 'download'
  },
  {
    title: 'Making Optimized Builds',
    description: 'Compile production bundles and minify assets.',
    icon: 'cpu'
  },
  {
    title: 'Generating Component Registry',
    description: 'Assemble component configurations and output registry files.',
    icon: 'layers',
    log: 'Bypassed: components.json configurations match target environment state.'
  },
  {
    title: 'Copying Files & Deploying',
    description: 'Distribute production bundles to serverless web nodes.',
    icon: 'copy',
    log: 'Error: Connection refused (exit code 11) on production CDN serverless node.'
  }
];

const Glyph = ({ name }: { name: DeployPipelineGlyph }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {GLYPHS[name] || GLYPHS.arrow}
  </svg>
);

const DeployPipeline: React.FC<DeployPipelineProps> = ({
  title = 'CI/CD Pipeline Protocol',
  subtitle = 'Execute build and deployment stages sequentially.',
  steps = DEFAULT_STEPS,
  speed = 900,
  autoRun = true,
  failAt = 4,
  skipAt = 3,
  closable = true,
  onClose,
  onRetry,
  width = 460,
  className = '',
  style
}) => {
  const [phase, setPhase] = useState<'idle' | 'running' | 'failed' | 'done'>('idle');
  const [active, setActive] = useState(-1);
  const autoStarted = useRef(false);

  useEffect(() => {
    if (!autoRun || autoStarted.current) return undefined;
    autoStarted.current = true;
    const timer = setTimeout(() => {
      setActive(0);
      setPhase('running');
    }, 400);
    return () => clearTimeout(timer);
  }, [autoRun]);

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = setTimeout(() => {
      if (active === failAt) {
        setPhase('failed');
        return;
      }
      if (active >= steps.length - 1) {
        setPhase('done');
        return;
      }
      setActive(index => index + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [phase, active, failAt, speed, steps.length]);

  const statusFor = (index: number): DeployPipelineStatus => {
    const skipped = index === skipAt;
    if (phase === 'idle') return 'idle';
    if (phase === 'done') return skipped ? 'bypassed' : 'done';
    if (phase === 'failed') {
      if (index < failAt) return skipped ? 'bypassed' : 'done';
      if (index === failAt) return 'error';
      return 'idle';
    }
    if (index < active) return skipped ? 'bypassed' : 'done';
    if (index === active) return 'active';
    return 'idle';
  };

  const retry = () => {
    onRetry?.();
    setActive(0);
    setPhase('running');
  };

  const label =
    phase === 'failed'
      ? 'Deploy Failed (Reset & Retry)'
      : phase === 'done'
        ? 'Deploy Complete (Run Again)'
        : phase === 'running'
          ? `Deploying ${Math.min(active + 1, steps.length)}/${steps.length}`
          : 'Run Pipeline';

  return (
    <div
      className={`deploy-pipeline${className ? ` ${className}` : ''}`}
      style={{ '--dp-width': `${width}px`, ...style } as CSSProperties}
    >
      <section className="deploy-pipeline__card" aria-label={title}>
        <header className="deploy-pipeline__head">
          <h3 className="deploy-pipeline__title">
            <span className="deploy-pipeline__spark">
              <Glyph name="sparkle" />
            </span>
            {title}
          </h3>
          {closable ? (
            <button type="button" className="deploy-pipeline__close" aria-label="Close pipeline" onClick={onClose}>
              <Glyph name="x" />
            </button>
          ) : null}
        </header>

        <p className="deploy-pipeline__sub">{subtitle}</p>

        <ol className="deploy-pipeline__steps" aria-live="polite">
          {steps.map((step, index) => {
            const status = statusFor(index);
            const log =
              status === 'error'
                ? step.log || `Error: ${step.title} did not finish.`
                : status === 'bypassed'
                  ? step.log || `Bypassed: ${step.title} was not needed.`
                  : null;

            return (
              <li className="deploy-pipeline__item" key={`${step.title}-${index}`}>
                <div className="deploy-pipeline__step" data-status={status}>
                  <span className="deploy-pipeline__tile" aria-hidden="true">
                    <Glyph name={step.icon || 'git'} />
                  </span>
                  <span className="deploy-pipeline__body">
                    <span className="deploy-pipeline__step-title">{step.title}</span>
                    <span className="deploy-pipeline__desc">{step.description}</span>
                  </span>
                  <span className="deploy-pipeline__status" data-status={status}>
                    <Glyph
                      name={
                        status === 'done'
                          ? 'check'
                          : status === 'error'
                            ? 'x'
                            : status === 'active'
                              ? 'spinner'
                              : 'arrow'
                      }
                    />
                    <span className="deploy-pipeline__sr">{STATUS_TEXT[status]}</span>
                  </span>
                </div>
                {log ? <p className="deploy-pipeline__log">{log}</p> : null}
              </li>
            );
          })}
        </ol>

        <button type="button" className="deploy-pipeline__action" onClick={retry} disabled={phase === 'running'}>
          <Glyph name="rotate" />
          {label}
        </button>
      </section>
    </div>
  );
};

export default DeployPipeline;
