'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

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

const THEMES = {
  dark: {
    '--dpl-surface': '#141416',
    '--dpl-panel': '#0c0c0e',
    '--dpl-raise': '#131315',
    '--dpl-raise-hover': '#18181b',
    '--dpl-line': 'rgba(255, 255, 255, 0.07)',
    '--dpl-line-strong': 'rgba(255, 255, 255, 0.16)',
    '--dpl-rail': 'rgba(255, 255, 255, 0.35)',
    '--dpl-ink': '#f4f4f6',
    '--dpl-muted': 'rgba(244, 244, 246, 0.52)',
    '--dpl-faint': 'rgba(244, 244, 246, 0.3)',
    '--dpl-chip': '#232327',
    '--dpl-ok': '#34d399',
    '--dpl-done-bg': '#dcfce7',
    '--dpl-done-ink': '#166534',
    '--dpl-run-bg': '#dbeafe',
    '--dpl-run-ink': '#1d4ed8',
    '--dpl-pend-bg': '#fef3c7',
    '--dpl-pend-ink': '#92400e',
    '--dpl-shadow': '0 30px 70px -40px rgba(0, 0, 0, 0.94)'
  },
  light: {
    '--dpl-surface': '#ffffff',
    '--dpl-panel': '#f7f8fb',
    '--dpl-raise': '#ffffff',
    '--dpl-raise-hover': '#eef1f6',
    '--dpl-line': 'rgba(23, 23, 27, 0.08)',
    '--dpl-line-strong': 'rgba(23, 23, 27, 0.16)',
    '--dpl-rail': 'rgba(23, 23, 27, 0.3)',
    '--dpl-ink': '#17171b',
    '--dpl-muted': 'rgba(23, 23, 27, 0.56)',
    '--dpl-faint': 'rgba(23, 23, 27, 0.3)',
    '--dpl-chip': '#eceef3',
    '--dpl-ok': '#059669',
    '--dpl-done-bg': '#dcfce7',
    '--dpl-done-ink': '#166534',
    '--dpl-run-bg': '#dbeafe',
    '--dpl-run-ink': '#1d4ed8',
    '--dpl-pend-bg': '#fef3c7',
    '--dpl-pend-ink': '#92400e',
    '--dpl-shadow': '0 24px 60px -38px rgba(24, 24, 27, 0.35)'
  }
};

const CHIP_TONE: Record<StepState, string> = {
  done: 'bg-[var(--dpl-done-bg)] text-[var(--dpl-done-ink)]',
  running: 'bg-[var(--dpl-run-bg)] text-[var(--dpl-run-ink)]',
  pending: 'bg-[var(--dpl-pend-bg)] text-[var(--dpl-pend-ink)]'
};

const AVATAR_TONE = [
  'bg-[linear-gradient(140deg,#f59e0b,#b45309)]',
  'bg-[linear-gradient(140deg,#38bdf8,#1d4ed8)]',
  'bg-[linear-gradient(140deg,#a78bfa,#6d28d9)]',
  'bg-[linear-gradient(140deg,#34d399,#047857)]'
];

const KEYFRAMES = `@keyframes dpl-spin { to { transform: rotate(360deg) } }
@keyframes dpl-reveal { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: translateY(0) } }`;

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
      className={`relative flex w-full justify-center text-left text-[var(--dpl-ink)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Deploy pipeline"
    >
      <style>{KEYFRAMES}</style>

      <div className="w-full max-w-[560px] rounded-[26px] border border-[var(--dpl-line)] bg-[var(--dpl-surface)] p-1.5 shadow-[var(--dpl-shadow)]">
        <header className="flex min-w-0 items-center gap-[9px] px-2.5 pb-2.5 pt-2">
          <span
            className="grid size-[26px] flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#60a5fa,#2563eb_58%,#1d4ed8)] text-[#f8fbff] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_14px_-8px_rgba(37,99,235,0.9)]"
            aria-hidden="true"
          >
            <span className="block size-[15px]">
              <Burst />
            </span>
          </span>
          <h3 className="m-0 min-w-0 truncate text-[16px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--dpl-ink)]">
            Deploy Pipeline
          </h3>
          <span
            className={`ml-auto inline-flex flex-none items-center gap-1.5 rounded-full border border-[var(--dpl-line)] bg-[var(--dpl-panel)] px-2.5 py-1 text-[10.5px] font-medium tracking-[0.005em] ${
              complete
                ? 'text-[color:color-mix(in_srgb,var(--dpl-ok)_82%,var(--dpl-ink))]'
                : 'text-[color:color-mix(in_srgb,var(--dpl-ink)_86%,transparent)]'
            }`}
          >
            <i className="block size-1.5 flex-none rounded-full bg-[var(--dpl-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--dpl-ok)_16%,transparent)]" />
            {complete ? 'Deployed' : 'Deploying'}
          </span>
        </header>

        <ol className="m-0 flex list-none flex-col gap-2 rounded-[18px] border border-[var(--dpl-line)] bg-[var(--dpl-panel)] px-3 pb-3 pt-2.5">
          {items.map((step, index) => {
            const state = statusFor(index);
            const open = expandedId === step.id;
            const canExpand = Boolean(step.detail) && state !== 'pending';
            const last = index === items.length - 1;

            return (
              <li key={step.id} data-state={state} className="grid grid-cols-[22px_minmax(0,1fr)] gap-3 py-1">
                <div className="relative flex justify-center">
                  <span
                    className={`grid size-[22px] place-items-center rounded-full ${
                      state === 'done'
                        ? 'bg-[color:color-mix(in_srgb,var(--dpl-ink)_94%,transparent)] text-[var(--dpl-surface)]'
                        : state === 'running'
                          ? 'border-[1.5px] border-[var(--dpl-line-strong)] bg-[var(--dpl-surface)]'
                          : 'border-[1.5px] border-[var(--dpl-line-strong)]'
                    }`}
                  >
                    {state === 'done' ? (
                      <span className="block size-3">
                        <Check />
                      </span>
                    ) : null}
                    {state === 'running' ? (
                      <span className="block size-3.5 rounded-full border-[1.5px] border-[color:color-mix(in_srgb,var(--dpl-ink)_18%,transparent)] border-t-[var(--dpl-ink)] [animation:dpl-spin_900ms_linear_infinite]" />
                    ) : null}
                  </span>
                  {!last ? (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-[-22px] left-1/2 top-[30px] w-px -translate-x-1/2 ${
                        state === 'done' ? 'bg-[var(--dpl-rail)]' : 'bg-[var(--dpl-line-strong)]'
                      }`}
                    />
                  ) : null}
                </div>

                <div className="min-w-0">
                  <div className="flex min-h-6 min-w-0 items-center gap-2">
                    <h4
                      className={`m-0 min-w-0 truncate text-[15px] font-semibold leading-[1.25] tracking-[-0.012em] ${
                        state === 'pending'
                          ? 'text-[color:color-mix(in_srgb,var(--dpl-ink)_78%,transparent)]'
                          : 'text-[var(--dpl-ink)]'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <span
                      className={`flex-none whitespace-nowrap rounded-[7px] px-2 py-px text-[10.5px] font-semibold leading-[1.7] tracking-[0.005em] ${
                        CHIP_TONE[state]
                      }`}
                    >
                      {state === 'done' ? step.duration || 'Done' : state === 'running' ? 'Running' : 'Pending'}
                    </span>
                  </div>

                  <div
                    className={`mt-2 rounded-xl border transition-colors duration-200 ${
                      state === 'pending'
                        ? 'border-[color:color-mix(in_srgb,var(--dpl-line)_70%,transparent)] bg-transparent'
                        : 'border-[var(--dpl-line)] bg-[var(--dpl-raise)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(open ? null : step.id)}
                      aria-expanded={canExpand ? open : undefined}
                      aria-controls={`${step.id}-detail`}
                      disabled={!canExpand}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl border-0 bg-transparent px-2.5 py-2 text-left font-[inherit] text-inherit transition-colors duration-150 enabled:hover:bg-[var(--dpl-raise-hover)] disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7aa2ff]"
                    >
                      <span
                        className={`grid size-[22px] flex-none place-items-center rounded-full text-[8.5px] font-bold tracking-[0.02em] text-white ${
                          AVATAR_TONE[index % 4]
                        } ${state === 'pending' ? 'opacity-50 grayscale' : ''}`}
                        aria-hidden="true"
                      >
                        {step.initials}
                      </span>
                      <span
                        className={`min-w-0 truncate text-[12.5px] font-medium tracking-[-0.005em] ${
                          state === 'pending'
                            ? 'text-[var(--dpl-faint)]'
                            : 'text-[color:color-mix(in_srgb,var(--dpl-ink)_80%,transparent)]'
                        }`}
                      >
                        {step.ownerName}
                      </span>
                      {canExpand ? (
                        <span
                          aria-hidden="true"
                          className={`ml-auto grid size-[13px] flex-none place-items-center text-[var(--dpl-faint)] transition-transform duration-200 ${
                            open ? 'rotate-90' : ''
                          }`}
                        >
                          <Chevron />
                        </span>
                      ) : null}
                    </button>

                    {open && canExpand ? (
                      <p
                        id={`${step.id}-detail`}
                        className="m-0 px-3 pb-2.5 text-[12.5px] leading-[1.5] text-[var(--dpl-muted)] [animation:dpl-reveal_240ms_cubic-bezier(0.22,1,0.36,1)]"
                      >
                        {step.detail}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <footer className="flex items-center gap-2 px-2.5 pb-1.5 pt-2.5">
          <span className="min-w-0 truncate text-[11.5px] text-[var(--dpl-muted)]">
            {complete ? (
              <>
                Deployed to production ·{' '}
                <strong className="font-semibold text-[var(--dpl-ink)]">all {total} stages</strong>
              </>
            ) : (
              <>
                Running stage{' '}
                <strong className="font-semibold text-[var(--dpl-ink)]">
                  {active + 1} of {total}
                </strong>
                {runningStep ? ` · ${runningStep.title}` : ''}
              </>
            )}
          </span>
          <span className="ml-auto flex-none whitespace-nowrap rounded-full bg-[var(--dpl-chip)] px-[9px] py-1 text-[10.5px] font-medium text-[var(--dpl-muted)]">
            {total} steps
          </span>
        </footer>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip-path:inset(50%)]"
      >
        {complete
          ? `Deployment complete. All ${total} stages finished.`
          : `Stage ${active + 1} of ${total} running: ${runningStep?.title ?? ''}.`}
      </span>
    </section>
  );
};

export default DeployPipeline;
