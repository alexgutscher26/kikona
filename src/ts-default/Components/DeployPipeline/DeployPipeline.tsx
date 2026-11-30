import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import './DeployPipeline.css';

export type DeployPipelineOwner = {
  name: string;
  role?: string;
};

export interface DeployPipelineStep {
  id?: string;
  title: string;
  duration?: string;
  owner: DeployPipelineOwner;
  detail?: string;
}

export interface DeployPipelineFrame {
  active: number;
  duration?: number;
}

export interface DeployPipelineProps {
  steps?: DeployPipelineStep[];
  cycle?: DeployPipelineFrame[];
  autoPlay?: boolean;
  pauseOnHover?: boolean;
  speed?: number;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

type StepState = 'done' | 'running' | 'pending';

type NormalizedStep = {
  id: string;
  title: string;
  duration: string;
  detail: string;
  ownerName: string;
  initials: string;
};

type NormalizedFrame = {
  active: number;
  duration: number;
};

const DEFAULT_STEPS: DeployPipelineStep[] = [
  {
    id: 'checkout',
    title: 'Source Code Checkout',
    duration: '12s',
    owner: { name: 'Maya Chen', role: 'Release' },
    detail: 'Cloned main@4f21c9b and restored the build cache from the previous run.'
  },
  {
    id: 'install',
    title: 'Dependency Installation',
    duration: '1m 45s',
    owner: { name: 'Ilya Petrov', role: 'Build' },
    detail: 'Installed 1,284 packages from the lockfile with no peer conflicts.'
  },
  {
    id: 'tests',
    title: 'Unit & Integration Tests',
    duration: '38s',
    owner: { name: 'Dan Okafor', role: 'Quality' },
    detail: 'Running 142 test suites across the entire codebase and waiting on the final shard.'
  },
  {
    id: 'build',
    title: 'Production Edge Build',
    duration: '46s',
    owner: { name: 'Rin Takahashi', role: 'Platform' },
    detail: 'Bundling 18 edge functions and uploading static assets to the production bucket.'
  }
];

const DEFAULT_CYCLE: DeployPipelineFrame[] = [
  { active: 0, duration: 1800 },
  { active: 1, duration: 2200 },
  { active: 2, duration: 2800 },
  { active: 3, duration: 2200 },
  { active: -1, duration: 2600 }
];

const normalizeSteps = (list?: DeployPipelineStep[]): NormalizedStep[] =>
  (Array.isArray(list) && list.length ? list : DEFAULT_STEPS).map((step, index) => {
    const ownerName = String(step?.owner?.name ?? 'Unassigned');
    const initials = ownerName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();

    return {
      id: String(step?.id ?? `step-${index + 1}`),
      title: String(step?.title ?? 'Untitled step'),
      duration: String(step?.duration ?? ''),
      detail: step?.detail ? String(step.detail) : '',
      ownerName,
      initials
    };
  });

const normalizeFrames = (list: DeployPipelineFrame[] | undefined, stepCount: number): NormalizedFrame[] => {
  const frames = Array.isArray(list) && list.length ? list : DEFAULT_CYCLE;
  return frames.map(frame => {
    const duration =
      typeof frame?.duration === 'number' && Number.isFinite(frame.duration) && frame.duration > 0
        ? frame.duration
        : 2000;

    return {
      active:
        typeof frame?.active === 'number' && Number.isFinite(frame.active)
          ? Math.max(-1, Math.min(stepCount - 1, frame.active))
          : -1,
      duration
    };
  });
};

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 12.5 4.3 4.3L19 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const Chevron = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Burst = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="m8.4 4.6 3.9 3.5 2.2-4.4M15.6 19.4l-3.9-3.5-2.2 4.4M4.6 8.4 8.1 12l-4.4 2.2M19.4 15.6 15.9 12l4.4-2.2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="2.4" fill="currentColor" />
  </svg>
);

const DeployPipeline = ({
  steps = DEFAULT_STEPS,
  cycle = DEFAULT_CYCLE,
  autoPlay = true,
  pauseOnHover = true,
  speed = 1,
  theme = 'dark',
  className = '',
  style
}: DeployPipelineProps) => {
  const items = useMemo(() => normalizeSteps(steps), [steps]);
  const frames = useMemo(() => normalizeFrames(cycle, items.length), [cycle, items.length]);

  const [frameIndex, setFrameIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const elapsedRef = useRef(0);

  const active = frames[frameIndex]?.active ?? 0;
  const total = items.length;
  const complete = active < 0;
  const runningStep = active >= 0 ? items[active] : null;

  useEffect(() => {
    if (frameIndex > frames.length - 1) setFrameIndex(0);
  }, [frameIndex, frames.length]);

  useEffect(() => {
    const current = active >= 0 ? items[active] : null;
    setExpandedId(current ? current.id : null);
  }, [active, items]);

  useEffect(() => {
    if (!autoPlay || (pauseOnHover && hovered) || !frames.length) return undefined;

    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      elapsedRef.current += Math.min(5, (now - last) / 1000);
      last = now;

      const seconds = Math.max(0.4, (frames[frameIndex]?.duration ?? 2000) / 1000 / Math.max(0.1, speed));
      if (elapsedRef.current >= seconds) {
        elapsedRef.current = 0;
        setFrameIndex(index => (index + 1) % frames.length);
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [autoPlay, hovered, pauseOnHover, frameIndex, frames, speed]);

  const statusFor = (index: number): StepState => {
    if (complete) return 'done';
    if (index < active) return 'done';
    if (index === active) return 'running';
    return 'pending';
  };

  return (
    <section
      className={`deploy-pipeline ${className}`.trim()}
      data-theme={theme}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Deploy pipeline"
    >
      <div className="deploy-pipeline__card">
        <header className="deploy-pipeline__header">
          <span className="deploy-pipeline__mark" aria-hidden="true">
            <Burst />
          </span>
          <h3 className="deploy-pipeline__heading">Deploy Pipeline</h3>
          <span className="deploy-pipeline__status" data-done={complete}>
            <i className="deploy-pipeline__status-dot" aria-hidden="true" />
            {complete ? 'Deployed' : 'Deploying'}
          </span>
        </header>

        <ol className="deploy-pipeline__list">
          {items.map((step, index) => {
            const state = statusFor(index);
            const open = expandedId === step.id;
            const canExpand = Boolean(step.detail) && state !== 'pending';

            return (
              <li className="deploy-pipeline__step" key={step.id} data-state={state}>
                <div className="deploy-pipeline__rail" aria-hidden="true">
                  <span className="deploy-pipeline__node" data-state={state}>
                    {state === 'done' ? <Check /> : null}
                    {state === 'running' ? <span className="deploy-pipeline__spinner" /> : null}
                  </span>
                </div>

                <div className="deploy-pipeline__body">
                  <div className="deploy-pipeline__head">
                    <h4 className="deploy-pipeline__title">{step.title}</h4>
                    <span className="deploy-pipeline__chip" data-tone={state}>
                      {state === 'done' ? step.duration || 'Done' : state === 'running' ? 'Running' : 'Pending'}
                    </span>
                  </div>

                  <div className="deploy-pipeline__panel" data-state={state}>
                    <button
                      type="button"
                      className="deploy-pipeline__owner"
                      onClick={() => setExpandedId(open ? null : step.id)}
                      aria-expanded={canExpand ? open : undefined}
                      aria-controls={`${step.id}-detail`}
                      disabled={!canExpand}
                    >
                      <span className="deploy-pipeline__avatar" data-tone={index % 4} aria-hidden="true">
                        {step.initials}
                      </span>
                      <span className="deploy-pipeline__owner-name">{step.ownerName}</span>
                      {canExpand ? (
                        <span className="deploy-pipeline__chevron" aria-hidden="true">
                          <Chevron />
                        </span>
                      ) : null}
                    </button>

                    {open && canExpand ? (
                      <p className="deploy-pipeline__detail" id={`${step.id}-detail`}>
                        {step.detail}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <footer className="deploy-pipeline__footer">
          <span className="deploy-pipeline__footer-text">
            {complete ? (
              <>
                Deployed to production · <strong>all {total} stages</strong>
              </>
            ) : (
              <>
                Running stage{' '}
                <strong>
                  {active + 1} of {total}
                </strong>
                {runningStep ? ` · ${runningStep.title}` : ''}
              </>
            )}
          </span>
          <span className="deploy-pipeline__count">{total} steps</span>
        </footer>
      </div>

      <span role="status" aria-live="polite" className="deploy-pipeline__sr-only">
        {complete
          ? `Deployment complete. All ${total} stages finished.`
          : `Stage ${active + 1} of ${total} running: ${runningStep?.title ?? ''}.`}
      </span>
    </section>
  );
};

export default DeployPipeline;
