'use client';

import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

import './GithubCard.css';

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
      className={`github-card${className ? ` ${className}` : ''}`}
      data-dark={dark ? '' : undefined}
      data-scheme={themeScheme}
      style={{ '--gh-accent': accent, ...style } as CSSProperties}
    >
      <span className="github-card__label">{text}</span>
      <span
        ref={triggerRef}
        className="github-card__trigger"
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
          className="github-card__link"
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
          className="github-card__popover"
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
          <div className="github-card__header">
            <img
              className="github-card__avatar"
              src={profile.avatarUrl}
              alt={`${profile.name} avatar`}
              loading="lazy"
              draggable={false}
            />
            <div className="github-card__identity">
              <span className="github-card__name">{profile.name}</span>
              <a className="github-card__handle" href={profileUrl} target="_blank" rel="noopener noreferrer">
                @{username}
              </a>
            </div>
          </div>

          <div
            className="github-card__grid"
            role="img"
            aria-label={`${total.toLocaleString()} contributions in ${year}`}
          >
            {days.map((day, index) => (
              <div className="github-card__cell" key={day.date || index}>
                <span
                  className="github-card__square"
                  style={{ backgroundColor: cellColor(day.level, accent) }}
                  title={day.date ? `${day.count} commits on ${formatDate(day.date)}` : undefined}
                />
                {day.date ? (
                  <span className="github-card__tip" aria-hidden="true">
                    {day.count} commits on {formatDate(day.date)}
                  </span>
                ) : null}
              </div>
            ))}
          </div>

          <p className="github-card__footer">
            {loading ? 'Loading contributions…' : `${total.toLocaleString()} contributions in ${year}`}
          </p>
        </motion.div>
      </span>
    </div>
  );
};

export default GithubCard;
