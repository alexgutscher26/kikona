'use client';

import React, { useEffect, useRef, useState, type ReactNode } from 'react';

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

const STEP_TONE: Record<DeployPipelineStatus, string> = {
  idle: 'opacity-[0.66] border-transparent',
  active: 'border-[#33333a] bg-[#1e1e22]',
  done: 'border-transparent',
  bypassed: 'border-transparent',
  error: 'border-[#4a1c21]'
};

const STATUS_TONE: Record<DeployPipelineStatus, string> = {
  idle: 'border-[#34343a] bg-transparent text-[#64646c]',
  active: 'border-[#f0a63c] bg-[#38260c] text-[#f0a63c]',
  done: 'border-transparent bg-[#f3f3f4] text-[#0e0e10]',
  bypassed: 'border-transparent bg-[#38260c] text-[#f0a63c]',
  error: 'border-transparent bg-[#3a1216] text-[#f2707a]'
};

const SPIN = '@keyframes dp-spin{to{transform:rotate(360deg)}}';

const Glyph = ({ name, className = '' }: { name: DeployPipelineGlyph; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={className}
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
  className = ''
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
    <div className={`w-full ${className}`} style={{ maxWidth: width }}>
      <style>{SPIN}</style>
      <section
        className="flex w-full flex-col gap-[10px] rounded-[22px] border border-[#232327] bg-[#0e0e10] p-5 font-[Geist,system-ui,sans-serif] text-[#f3f3f4] shadow-[0_24px_60px_rgb(0_0_0/0.45)]"
        aria-label={title}
      >
        <header className="flex items-start justify-between gap-3">
          <h3 className="m-0 flex items-center gap-[10px] text-[21px] leading-[1.2] font-semibold tracking-[-0.5px]">
            <span className="inline-flex h-5 w-5 fill-current">
              <Glyph name="sparkle" className="h-full w-full" />
            </span>
            {title}
          </h3>
          {closable ? (
            <button
              type="button"
              className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg border-0 bg-[#202024] text-[#8e8e96] transition hover:bg-[#292930] hover:text-[#f3f3f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0a63c]"
              aria-label="Close pipeline"
              onClick={onClose}
            >
              <Glyph name="x" className="h-[13px] w-[13px]" />
            </button>
          ) : null}
        </header>

        <p className="m-0 mb-1 text-[13px] leading-[1.45] text-[#8e8e96]">{subtitle}</p>

        <ol className="m-0 flex list-none flex-col gap-2 p-0" aria-live="polite">
          {steps.map((step, index) => {
            const status = statusFor(index);
            const log =
              status === 'error'
                ? step.log || `Error: ${step.title} did not finish.`
                : status === 'bypassed'
                  ? step.log || `Bypassed: ${step.title} was not needed.`
                  : null;

            return (
              <li className="flex flex-col" key={`${step.title}-${index}`}>
                <div
                  className={`flex items-center gap-[14px] rounded-[16px] border bg-[#1a1a1d] px-[14px] py-[13px] transition-colors duration-200 ${STEP_TONE[status]}`}
                >
                  <span className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] bg-[#242428] text-[#f3f3f4]">
                    <Glyph name={step.icon || 'git'} className="h-[19px] w-[19px]" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="text-[15.5px] leading-[1.25] font-semibold tracking-[-0.2px]">{step.title}</span>
                    <span className="text-[12.5px] leading-[1.4] text-[#8e8e96]">{step.description}</span>
                  </span>
                  <span
                    className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${STATUS_TONE[status]}`}
                  >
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
                      className={`h-[15px] w-[15px] [stroke-width:2.4] ${
                        status === 'active' ? 'motion-safe:animate-[dp-spin_900ms_linear_infinite]' : ''
                      }`}
                    />
                    <span className="absolute h-px w-px overflow-hidden [clip:rect(0_0_0_0)] whitespace-nowrap">
                      {STATUS_TEXT[status]}
                    </span>
                  </span>
                </div>
                {log ? (
                  <p className="mt-1.5 mr-1 mb-0 ml-[14px] rounded-xl bg-[#17171a] px-3 py-2.5 font-[Geist_Mono,ui-monospace,Menlo,monospace] text-[11.75px] leading-[1.6] break-words text-[#8e8e96]">
                    {log}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          className="mt-1.5 inline-flex w-full items-center justify-center gap-[9px] rounded-[14px] border border-[#2c2c31] bg-[#1d1d20] px-4 py-[13px] font-[inherit] text-[13.5px] font-medium tracking-[-0.1px] text-[#f3f3f4] transition hover:border-[#3a3a42] hover:bg-[#26262b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0a63c] disabled:cursor-default disabled:opacity-70"
          onClick={retry}
          disabled={phase === 'running'}
        >
          <Glyph name="rotate" className="h-[15px] w-[15px]" />
          {label}
        </button>
      </section>
    </div>
  );
};

export default DeployPipeline;
