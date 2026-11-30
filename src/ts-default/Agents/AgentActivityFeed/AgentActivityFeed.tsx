'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import './AgentActivityFeed.css';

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
    '--aaf-tile-a': `hsl(${hue} 82% 66%)`,
    '--aaf-tile-b': `hsl(${(hue + 42) % 360} 74% 47%)`
  } as CSSProperties;
};

const Face = ({ mood }: { mood: ActivityStatus }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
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
      className={`agent-activity-feed ${className}`.trim()}
      data-theme={theme}
      data-filter={filter}
      style={style}
      aria-label="Agent activity feed"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="agent-activity-feed__frame">
        <header className="agent-activity-feed__head">
          <h3 className="agent-activity-feed__title">Agent&apos;s activity feed</h3>
          <button
            type="button"
            className="agent-activity-feed__pill"
            data-filter={filter}
            onClick={advance}
            aria-label={`Showing ${filterLabel.toLowerCase()} events. ${count} ${
              count === 1 ? 'event' : 'events'
            }. Click to show ${nextLabel.toLowerCase()}.`}
          >
            <span className="agent-activity-feed__dot" aria-hidden="true">
              <span className="agent-activity-feed__dot-ping" />
              <span className="agent-activity-feed__dot-core" />
            </span>
            <span className="agent-activity-feed__count">
              {count} {count === 1 ? 'event' : 'events'}
            </span>
          </button>
        </header>

        <div className="agent-activity-feed__card">
          <div
            className="agent-activity-feed__viewport"
            style={contentHeight ? { height: `${contentHeight}px` } : undefined}
          >
            <div className="agent-activity-feed__content" ref={contentRef}>
              {groups.length ? (
                groups.map(([group, groupItems]) => (
                  <div className="agent-activity-feed__group" key={group}>
                    <span className="agent-activity-feed__group-label">{group}</span>
                    <ul className="agent-activity-feed__list">
                      {groupItems.map((item, itemIndex) => (
                        <li
                          className="agent-activity-feed__row"
                          key={item.id}
                          style={{ animationDelay: `${Math.min(itemIndex * 40, 160)}ms` }}
                        >
                          <span className="agent-activity-feed__tile" style={tileStyle(item.agent)} aria-hidden="true">
                            <Face mood={item.status} />
                          </span>
                          <span className="agent-activity-feed__body">
                            <span className="agent-activity-feed__line">
                              <span className="agent-activity-feed__agent">{item.agent}</span>
                              <span className="agent-activity-feed__status" data-status={item.status}>
                                {STATUS_LABEL[item.status]}
                              </span>
                            </span>
                            <span className="agent-activity-feed__desc">{item.description}</span>
                          </span>
                          <span className="agent-activity-feed__time">{item.time}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p className="agent-activity-feed__empty">Nothing {emptyLabel}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <span className="agent-activity-feed__sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </section>
  );
};

export default AgentActivityFeed;
