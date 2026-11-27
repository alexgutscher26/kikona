'use client';

import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export type GithubThemeScheme = 'monochrome' | 'green' | 'blue' | 'purple';

export interface GithubContribution {
  date: string;
  count: number;
  level: number;
}

export interface GithubCardProps {
  username: string;
  name?: string;
  avatarUrl?: string;
  year?: number | string;
  text?: string;
  linkText?: string;
  href?: string;
  themeScheme?: GithubThemeScheme;
  contributionsData?: GithubContribution[];
  totalContributions?: number;
  enableLinkTilt?: boolean;
  linkTiltMaxRotate?: number;
  enableCardTilt?: boolean;
  cardTiltMaxRotate?: number;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DAY_MS = 86400000;
const EMPTY_CONTRIBUTIONS: GithubContribution[] = [];
const ACCENTS: Record<GithubThemeScheme, string> = {
  monochrome: 'currentColor',
  green: '#22c55e',
  blue: '#3b82f6',
  purple: '#a855f7'
};
const LEVEL_MIX = [0, 22, 40, 62, 86];

const generateEmptyContributions = (): GithubContribution[] => {
  const today = new Date();
  const end = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Array.from({ length: 119 }, (_, index) => ({
    date: new Date(end - (118 - index) * DAY_MS).toISOString().slice(0, 10),
    count: 0,
    level: 0
  }));
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const cellColor = (level: number, accent: string) => {
  const mix = LEVEL_MIX[Math.min(4, Math.max(0, level))];
  if (!mix) return 'color-mix(in srgb, currentColor 8%, transparent)';
  return `color-mix(in srgb, ${accent} ${mix}%, transparent)`;
};

const GithubCard: React.FC<GithubCardProps> = ({
  username,
  name = 'GitHub User',
  avatarUrl = '',
  year = new Date().getFullYear(),
  text = 'Follow me on',
  linkText = 'GitHub',
  href = '',
  themeScheme = 'monochrome',
  contributionsData = EMPTY_CONTRIBUTIONS,
  totalContributions,
  enableLinkTilt = true,
  linkTiltMaxRotate = 5,
  enableCardTilt = true,
  cardTiltMaxRotate = 5,
  dark = false,
  className = '',
  style
}) => {
  const [open, setOpen] = useState(false);
  const [hoverType, setHoverType] = useState<'none' | 'link' | 'card'>('none');
  const [profile, setProfile] = useState({
    name,
    avatarUrl: avatarUrl || `https://github.com/${username}.png`
  });
  const [days, setDays] = useState<GithubContribution[]>(() =>
    contributionsData.length ? contributionsData : generateEmptyContributions()
  );
  const [loading, setLoading] = useState(!contributionsData.length);

  const linkRef = useRef<HTMLAnchorElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(springY, value => {
    const max = hoverType === 'link' ? linkTiltMaxRotate : cardTiltMaxRotate;
    return max - ((value + 20) / 40) * (2 * max);
  });
  const rotateY = useTransform(springX, value => {
    const max = hoverType === 'link' ? linkTiltMaxRotate : cardTiltMaxRotate;
    return -max + ((value + 20) / 40) * (2 * max);
  });

  useEffect(() => {
    if (contributionsData.length) {
      setDays(contributionsData);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    setLoading(true);

    const loadProfile = fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      signal: controller.signal
    })
      .then(response => (response.ok ? response.json() : null))
      .then(data => {
        if (!active || !data) return;
        setProfile({
          name: data.name || data.login || name,
          avatarUrl: data.avatar_url || avatarUrl || `https://github.com/${username}.png`
        });
      })
      .catch(() => {});

    const loadContributions = fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${encodeURIComponent(year)}`,
      { signal: controller.signal }
    )
      .then(response => (response.ok ? response.json() : null))
      .then(data => {
        if (!active || !data || !Array.isArray(data.contributions)) return;
        const all = data.contributions as GithubContribution[];
        const inYear = all.filter(day => String(day.date).startsWith(String(year)));
        const window = (inYear.length ? inYear : all).slice(-119);
        if (window.length) {
          setDays(
            window.map(day => ({
              date: day.date,
              count: Number(day.count) || 0,
              level: Math.min(4, Math.max(0, Number(day.level) || 0))
            }))
          );
        }
      })
      .catch(() => {});

    Promise.allSettled([loadProfile, loadContributions]).then(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [username, year, name, avatarUrl, contributionsData]);

  const accent = ACCENTS[themeScheme] || ACCENTS.monochrome;
  const profileUrl = href || `https://github.com/${username}`;
  const total = totalContributions ?? days.reduce((sum, day) => sum + day.count, 0);

  const resetTilt = () => {
    setHoverType('none');
    x.set(0);
    y.set(0);
  };

  const track = (event: React.PointerEvent<HTMLElement>, element: HTMLElement | null, enabled: boolean) => {
    if (!enabled || !element) {
      x.set(0);
      y.set(0);
      return;
    }
    const rect = element.getBoundingClientRect();
    x.set(((event.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 20);
    y.set(((event.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * 20);
  };

  const close = () => {
    setOpen(false);
    resetTilt();
  };

  return (
    <div
      className={`group relative inline-flex items-center gap-1.5 [color:inherit] [font-family:inherit] text-[15px] leading-[1.4]${className ? ` ${className}` : ''}`}
      data-dark={dark ? '' : undefined}
      data-scheme={themeScheme}
      style={{ '--gh-accent': accent, ...style } as CSSProperties}
    >
      <span className="opacity-[0.78]">{text}</span>
      <span
        ref={triggerRef}
        className="relative inline-flex"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={close}
        onFocus={() => setOpen(true)}
        onBlur={event => {
          if (!triggerRef.current?.contains(event.relatedTarget as Node | null)) close();
        }}
        onKeyDown={event => {
          if (event.key === 'Escape') close();
        }}
      >
        <a
          ref={linkRef}
          className="cursor-pointer rounded font-semibold text-inherit no-underline underline-offset-[3px] hover:underline focus-visible:[outline:2px_solid_currentColor] focus-visible:[outline-offset:4px]"
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerEnter={() => setHoverType('link')}
          onPointerMove={event => track(event, linkRef.current, enableLinkTilt)}
        >
          {linkText}
        </a>

        <motion.div
          ref={cardRef}
          className="absolute bottom-[calc(100%+16px)] left-1/2 z-50 -ml-40 w-80 max-w-[calc(100vw-32px)] rounded-2xl border border-dashed border-neutral-300 bg-white/95 p-5 text-left text-neutral-900 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28),0_2px_8px_rgba(0,0,0,0.06)] backdrop-blur-md after:absolute after:top-full after:left-0 after:h-[18px] after:w-full after:content-[''] group-data-[dark]:border-[#2e2e2e] group-data-[dark]:bg-[rgba(18,18,20,0.88)] group-data-[dark]:text-[#f5f5f5] group-data-[dark]:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.25)]"
          initial="hidden"
          animate={open ? 'visible' : 'hidden'}
          variants={{
            hidden: {
              opacity: 0,
              y: 6,
              scale: 0.98,
              filter: 'blur(2px)',
              pointerEvents: 'none',
              transformOrigin: 'bottom center',
              transition: { duration: 0.15, ease: 'easeIn' }
            },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              pointerEvents: 'auto',
              transformOrigin: 'bottom center',
              transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
            }
          }}
          style={{
            x: springX,
            rotateX,
            rotateY,
            transformPerspective: 1000,
            transformStyle: 'preserve-3d'
          }}
          onPointerEnter={() => setHoverType('card')}
          onPointerMove={event => track(event, cardRef.current, enableCardTilt)}
        >
          <div className="mb-4 flex items-center gap-3.5">
            <img
              className="h-12 w-12 flex-none rounded-full border border-neutral-200 object-cover shadow-sm group-data-[dark]:border-neutral-700 group-data-[dark]:shadow-none"
              src={profile.avatarUrl}
              alt={`${profile.name} avatar`}
              loading="lazy"
              draggable={false}
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm leading-[1.3] font-semibold">{profile.name}</span>
              <a
                className="truncate text-[13px] leading-[1.3] text-neutral-500 no-underline transition-colors hover:text-neutral-800 group-data-[dark]:text-neutral-400 group-data-[dark]:hover:text-neutral-100"
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{username}
              </a>
            </div>
          </div>

          <div
            className="mx-auto grid w-max select-none grid-flow-col grid-rows-7 gap-[3px]"
            role="img"
            aria-label={`${total.toLocaleString()} contributions in ${year}`}
          >
            {days.map((day, index) => (
              <div className="group/cell relative h-3 w-3" key={day.date || index}>
                <span
                  className="block h-3 w-3 cursor-pointer rounded-[2.5px] [transition:transform_200ms_cubic-bezier(0.16,1,0.3,1)] hover:z-[2] hover:scale-[1.3] motion-reduce:transition-none motion-reduce:hover:scale-100"
                  style={{ backgroundColor: cellColor(day.level, accent) }}
                  title={day.date ? `${day.count} commits on ${formatDate(day.date)}` : undefined}
                />
                {day.date ? (
                  <span
                    className="pointer-events-none invisible absolute bottom-[calc(100%+6px)] left-1/2 z-[60] -translate-x-1/2 translate-y-0.5 rounded bg-neutral-900/95 px-2 py-1 text-[10px] leading-[1.4] font-semibold whitespace-nowrap text-white opacity-0 shadow-md [transition:opacity_120ms_ease,transform_120ms_ease,visibility_120ms] group-hover/cell:visible group-hover/cell:translate-y-0 group-hover/cell:opacity-100 group-data-[dark]:bg-neutral-100/95 group-data-[dark]:text-neutral-900"
                    aria-hidden="true"
                  >
                    {day.count} commits on {formatDate(day.date)}
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <p className="mt-3.5 text-center text-[11px] leading-[1.4] opacity-55">
            {loading ? 'Loading contributions…' : `${total.toLocaleString()} contributions in ${year}`}
          </p>
        </motion.div>
      </span>
    </div>
  );
};

export default GithubCard;
