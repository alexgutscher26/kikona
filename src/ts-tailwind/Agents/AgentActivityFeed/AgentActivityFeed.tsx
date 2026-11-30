'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

export type ActivityStatus = 'running' | 'failed' | 'completed';

export interface AgentActivityItem {
  id: string;
  agent: string;
  status: ActivityStatus;
  description: string;
  time: string;
  group: string;
}

export type AgentActivityPresetKey = 'general' | 'devops';

export interface AgentActivityFeedProps {
  preset?: AgentActivityPresetKey;
  animation?: 'active' | 'inactive' | boolean;
  autoPlay?: boolean;
  speed?: number;
  pauseOnHover?: boolean;
  cyclePresets?: boolean;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

const STEP_MS = 2800;

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'running', label: 'Running' },
  { key: 'failed', label: 'Failed' },
  { key: 'completed', label: 'Completed' }
];

const STATUS_LABEL = {
  running: 'Running',
  failed: 'Failed',
  completed: 'Completed'
};

const PRESETS: Record<AgentActivityPresetKey, { name: string; items: AgentActivityItem[] }> = {
  general: {
    name: 'Autonomous Operations',
    items: [
      {
        id: 'act-1',
        agent: 'Vector Indexer',
        status: 'running',
        description: 'Reindexing 42k embeddings in cluster us-east…',
        time: '2m',
        group: 'Today'
      },
      {
        id: 'act-2',
        agent: 'Token Guard',
        status: 'failed',
        description: 'Rate ceiling reached on model tier gpt-5',
        time: '18m',
        group: 'Today'
      },
      {
        id: 'act-3',
        agent: 'Prompt Optimizer',
        status: 'completed',
        description: 'Reduced system latency by 28% across 12 chains',
        time: '45m',
        group: 'Today'
      },
      {
        id: 'act-4',
        agent: 'Context Pruner',
        status: 'completed',
        description: 'Compressed active memory buffer to 4.2k tokens',
        time: '2h',
        group: 'Today'
      },
      {
        id: 'act-5',
        agent: 'Telemetry Probe',
        status: 'completed',
        description: 'Synced 1.8M traces to cold storage bucket',
        time: '5h',
        group: 'Earlier'
      },
      {
        id: 'act-6',
        agent: 'Model Router',
        status: 'failed',
        description: 'Upstream gateway timeout on primary fallback',
        time: '8h',
        group: 'Earlier'
      },
      {
        id: 'act-7',
        agent: 'Knowledge Sync',
        status: 'completed',
        description: 'Merged documentation updates into vector space',
        time: '12h',
        group: 'Earlier'
      },
      {
        id: 'act-8',
        agent: 'Key Vault Guard',
        status: 'completed',
        description: 'Rotated ephemeral API access credentials',
        time: '2d',
        group: 'This Week'
      },
      {
        id: 'act-9',
        agent: 'Policy Inspector',
        status: 'failed',
        description: 'Blocked unauthorized external webhook endpoint',
        time: '3d',
        group: 'This Week'
      },
      {
        id: 'act-10',
        agent: 'Semantic Cache',
        status: 'completed',
        description: 'Evicted 3,420 stale prompt responses',
        time: '4d',
        group: 'This Week'
      }
    ]
  },
  devops: {
    name: 'Infrastructure & Edge',
    items: [
      {
        id: 'dev-1',
        agent: 'Edge Mesh Sentinel',
        status: 'running',
        description: 'Propagating routing policy to 34 edge regions…',
        time: '1m',
        group: 'Today'
      },
      {
        id: 'dev-2',
        agent: 'Postgres Optimizer',
        status: 'completed',
        description: 'Vacuumed partitions and updated statistics',
        time: '25m',
        group: 'Today'
      },
      {
        id: 'dev-3',
        agent: 'Container Sandbox',
        status: 'failed',
        description: 'OOM kill triggered on isolated worker daemon',
        time: '1h',
        group: 'Today'
      },
      {
        id: 'dev-4',
        agent: 'TLS Provisioner',
        status: 'completed',
        description: 'Issued zero-trust mTLS certificates for api nodes',
        time: '6h',
        group: 'Earlier'
      },
      {
        id: 'dev-5',
        agent: 'DDoS Shield',
        status: 'completed',
        description: 'Mitigated 14 Gbps SYN flood on ingress router',
        time: '10h',
        group: 'Earlier'
      },
      {
        id: 'dev-6',
        agent: 'Artifact Registry',
        status: 'failed',
        description: 'Checksum mismatch verifying base image layer',
        time: '2d',
        group: 'This Week'
      }
    ]
  }
};

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--aaf-surface': '#0b0b0e',
    '--aaf-sheen': 'radial-gradient(130% 100% at 8% -32%, rgba(56, 189, 248, 0.13), transparent 58%)',
    '--aaf-panel': '#131318',
    '--aaf-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.035), transparent 42%)',
    '--aaf-tile': '#1b1b21',
    '--aaf-row-hover': 'rgba(255, 255, 255, 0.05)',
    '--aaf-line': 'rgba(255, 255, 255, 0.07)',
    '--aaf-line-strong': 'rgba(255, 255, 255, 0.14)',
    '--aaf-ink': '#f4f4f6',
    '--aaf-muted': 'rgba(244, 244, 246, 0.52)',
    '--aaf-faint': 'rgba(244, 244, 246, 0.32)',
    '--aaf-ok': '#34d399',
    '--aaf-warn': '#fbbf24',
    '--aaf-danger': '#fb7185',
    '--aaf-accent': '#38bdf8',
    '--aaf-shadow': '0 28px 64px -36px rgba(0, 0, 0, 0.9)'
  },
  light: {
    '--aaf-surface': '#ffffff',
    '--aaf-sheen': 'radial-gradient(130% 100% at 8% -32%, rgba(14, 165, 233, 0.1), transparent 58%)',
    '--aaf-panel': '#f7f8fb',
    '--aaf-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.9), transparent 46%)',
    '--aaf-tile': '#ffffff',
    '--aaf-row-hover': 'rgba(24, 24, 27, 0.045)',
    '--aaf-line': 'rgba(24, 24, 27, 0.08)',
    '--aaf-line-strong': 'rgba(24, 24, 27, 0.16)',
    '--aaf-ink': '#17171b',
    '--aaf-muted': 'rgba(23, 23, 27, 0.56)',
    '--aaf-faint': 'rgba(23, 23, 27, 0.34)',
    '--aaf-ok': '#059669',
    '--aaf-warn': '#b45309',
    '--aaf-danger': '#be123c',
    '--aaf-accent': '#0284c7',
    '--aaf-shadow': '0 24px 60px -36px rgba(24, 24, 27, 0.32)'
  }
};

const STATUS_TONE: Record<ActivityStatus, string> = {
  running:
    'border-[color:color-mix(in_srgb,var(--aaf-warn)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--aaf-warn)_13%,transparent)] text-[color:color-mix(in_srgb,var(--aaf-warn)_80%,var(--aaf-ink))]',
  failed:
    'border-[color:color-mix(in_srgb,var(--aaf-danger)_32%,transparent)] bg-[color:color-mix(in_srgb,var(--aaf-danger)_14%,transparent)] text-[color:color-mix(in_srgb,var(--aaf-danger)_82%,var(--aaf-ink))]',
  completed:
    'border-[color:color-mix(in_srgb,var(--aaf-ok)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--aaf-ok)_12%,transparent)] text-[color:color-mix(in_srgb,var(--aaf-ok)_78%,var(--aaf-ink))]'
};

const DOT_TONE: Record<string, string> = {
  all: 'bg-[var(--aaf-ok)]',
  running: 'bg-[var(--aaf-warn)]',
  failed: 'bg-[var(--aaf-danger)]',
  completed: 'bg-[var(--aaf-ok)]'
};

const KEYFRAMES = `@keyframes aaf-in { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: translateY(0) } }
@keyframes aaf-ping { 0% { opacity: 0.6; transform: scale(1) } 70%, 100% { opacity: 0; transform: scale(2.4) } }
@keyframes aaf-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.45 } }`;

const hueOf = (name: string) => {
  let hue = 0;
  for (let index = 0; index < name.length; index += 1) {
    hue = (hue * 33 + name.charCodeAt(index)) % 360;
  }
  return hue;
};

const tileStyle = (name: string): CSSProperties => {
  const hue = hueOf(name);
  return {
    backgroundImage: `linear-gradient(140deg, hsl(${hue} 82% 66%), hsl(${(hue + 42) % 360} 74% 47%))`,
    boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 10px 20px -14px hsl(${(hue + 42) % 360} 74% 47% / 0.7)`
  };
};

const Face = ({ mood }: { mood: ActivityStatus }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="size-[22px]">
    <circle cx="11.6" cy="12.6" r="1.85" fill="currentColor" />
    <circle cx="20.4" cy="12.6" r="1.85" fill="currentColor" />
    {mood === 'failed' ? (
      <path
        d="M11 21.2c1.5-1.9 3.2-2.9 5-2.9s3.5 1 5 2.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ) : mood === 'running' ? (
      <circle cx="16" cy="19.4" r="2.5" fill="currentColor" opacity="0.85" />
    ) : (
      <path
        d="M11 19.2c1.5 2.1 3.2 3.1 5 3.1s3.5-1 5-3.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
  </svg>
);

const AgentActivityFeed = ({
  preset = 'general',
  animation = 'active',
  autoPlay = true,
  speed = 1,
  pauseOnHover = true,
  cyclePresets = false,
  theme = 'dark',
  className = '',
  style
}: AgentActivityFeedProps) => {
  const animated = animation === true || animation === 'active';

  const [presetKey, setPresetKey] = useState<AgentActivityPresetKey>(preset);
  const [filter, setFilter] = useState<string>('all');
  const [hovered, setHovered] = useState<boolean>(false);
  const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPresetKey(preset);
    setFilter('all');
  }, [preset]);

  const activePreset = PRESETS[presetKey] ?? PRESETS.general;
  const items = activePreset.items;

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter(item => item.status === filter)),
    [items, filter]
  );

  const groups = useMemo(() => {
    const map = new Map<string, AgentActivityItem[]>();
    filtered.forEach(item => {
      const list = map.get(item.group);
      if (list) {
        list.push(item);
      } else {
        map.set(item.group, [item]);
      }
    });
    return Array.from(map.entries());
  }, [filtered]);

  useLayoutEffect(() => {
    const element = contentRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      const next = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      if (next > 0) setContentHeight(Math.round(next));
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const advance = useCallback(() => {
    const index = FILTERS.findIndex(entry => entry.key === filter);

    if (index + 1 < FILTERS.length) {
      setFilter(FILTERS[index + 1].key);
      return;
    }

    if (cyclePresets) {
      const keys = Object.keys(PRESETS) as AgentActivityPresetKey[];
      const next = keys[(keys.indexOf(presetKey) + 1) % keys.length];
      setPresetKey(next);
    }

    setFilter('all');
  }, [filter, cyclePresets, presetKey]);

  useEffect(() => {
    if (!animated || !autoPlay) return undefined;
    if (pauseOnHover && hovered) return undefined;

    const pace = Math.min(5, Math.max(0.25, Number(speed) || 1));
    const timer = window.setTimeout(advance, Math.round(STEP_MS / pace));

    return () => window.clearTimeout(timer);
  }, [animated, autoPlay, hovered, pauseOnHover, speed, advance]);

  const filterIndex = FILTERS.findIndex(entry => entry.key === filter);
  const filterLabel = FILTERS[filterIndex]?.label ?? 'All';
  const nextLabel = FILTERS[(filterIndex + 1) % FILTERS.length].label;
  const count = filtered.length;
  const emptyLabel = filter === 'all' ? 'here yet' : filterLabel.toLowerCase();

  const announcement = `${count} ${filter === 'all' ? '' : `${filter} `}event${count === 1 ? '' : 's'} · ${
    activePreset.name
  }`;

  return (
    <section
      className={`w-full max-w-[400px] text-left text-[13px] leading-[1.4] [--aaf-ease:cubic-bezier(0.16,1,0.3,1)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style } as CSSProperties}
      aria-label="Agent activity feed"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{KEYFRAMES}</style>

      <div className="flex flex-col rounded-[26px] border border-[var(--aaf-line)] bg-[var(--aaf-surface)] bg-[image:var(--aaf-sheen)] p-1.5 shadow-[var(--aaf-shadow)]">
        <header className="flex flex-none items-center justify-between gap-3 px-2 pb-2.5 pt-1.5">
          <h3 className="m-0 min-w-0 truncate text-[14px] font-semibold tracking-[-0.015em] text-[var(--aaf-ink)]">
            Agent&apos;s activity feed
          </h3>
          <button
            type="button"
            onClick={advance}
            aria-label={`Showing ${filterLabel.toLowerCase()} events. ${count} ${
              count === 1 ? 'event' : 'events'
            }. Click to show ${nextLabel.toLowerCase()}.`}
            className="inline-flex flex-none cursor-pointer items-center gap-[7px] rounded-full border border-[var(--aaf-line)] bg-[var(--aaf-tile)] px-2.5 py-[5px] font-[inherit] text-[10.5px] font-medium tracking-[0.005em] text-[var(--aaf-ink)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--aaf-line-strong)] hover:bg-[color:color-mix(in_srgb,var(--aaf-ink)_8%,var(--aaf-tile))] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--aaf-accent)]"
          >
            <span className="relative grid size-2 flex-none place-items-center" aria-hidden="true">
              <span
                className={`absolute inset-0 rounded-full opacity-70 [animation:aaf-ping_2.25s_cubic-bezier(0,0,0.2,1)_infinite] ${DOT_TONE[filter]}`}
              />
              <span
                className={`relative size-2 rounded-full [animation:aaf-pulse_2s_ease-in-out_infinite] ${DOT_TONE[filter]}`}
              />
            </span>
            <span className="whitespace-nowrap tabular-nums">
              {count} {count === 1 ? 'event' : 'events'}
            </span>
          </button>
        </header>

        <div className="overflow-hidden rounded-[19px] border border-[var(--aaf-line)] bg-[var(--aaf-panel)] bg-[image:var(--aaf-panel-sheen)] p-1.5">
          <div
            className="relative overflow-hidden transition-[height] duration-300 ease-[var(--aaf-ease)]"
            style={contentHeight ? { height: `${contentHeight}px` } : undefined}
          >
            <div className="flex flex-col gap-2 p-1" ref={contentRef}>
              {groups.length ? (
                groups.map(([group, groupItems]) => (
                  <div className="flex flex-col gap-2" key={group}>
                    <span className="px-2.5 pb-px text-[10.5px] font-medium tracking-[0.01em] text-[var(--aaf-muted)]">
                      {group}
                    </span>
                    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                      {groupItems.map((item, itemIndex) => (
                        <li
                          key={item.id}
                          style={{ animationDelay: `${Math.min(itemIndex * 40, 160)}ms` }}
                          className="flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors hover:bg-[var(--aaf-row-hover)] [animation:aaf-in_200ms_var(--aaf-ease)_both]"
                        >
                          <span
                            className="relative flex size-9 flex-none items-center justify-center overflow-hidden rounded-[11px] text-white/95"
                            style={tileStyle(item.agent)}
                            aria-hidden="true"
                          >
                            <Face mood={item.status} />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex min-w-0 items-center gap-[7px]">
                              <span className="truncate text-[12.5px] font-semibold tracking-[-0.012em] text-[var(--aaf-ink)]">
                                {item.agent}
                              </span>
                              <span
                                className={`flex-none whitespace-nowrap rounded-[7px] border px-1.5 py-px text-[9.5px] font-medium leading-[1.5] tracking-[0.005em] ${STATUS_TONE[item.status]}`}
                              >
                                {STATUS_LABEL[item.status]}
                              </span>
                            </span>
                            <span className="truncate text-[10.5px] leading-[1.35] text-[var(--aaf-muted)]">
                              {item.description}
                            </span>
                          </span>
                          <span className="flex-none whitespace-nowrap text-[11.5px] tabular-nums text-[var(--aaf-muted)]">
                            {item.time}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p className="m-0 px-4 py-[26px] text-center text-[11px] font-medium text-[var(--aaf-muted)]">
                  Nothing {emptyLabel}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0_0_0_0)] [clip-path:inset(50%)]"
      >
        {announcement}
      </span>
    </section>
  );
};

export default AgentActivityFeed;
