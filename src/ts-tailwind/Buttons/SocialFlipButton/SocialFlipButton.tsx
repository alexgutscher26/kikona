'use client';

import React, { type CSSProperties, type ReactNode } from 'react';

export type SocialPlatform = 'github' | 'x' | 'linkedin' | 'instagram' | 'facebook' | 'email' | 'youtube';

export interface SocialItem {
  platform?: SocialPlatform | string;
  label?: string;
  letter?: string;
  href?: string;
  onClick?: () => void;
}

export interface SocialFlipButtonProps {
  items?: SocialItem[];
  size?: number;
  radius?: number;
  gap?: number;
  stagger?: number;
  flipDuration?: number;
  labels?: boolean;
  surfaceColor?: string;
  frontColor?: string;
  frontTextColor?: string;
  backColor?: string;
  backTextColor?: string;
  accentColor?: string;
  className?: string;
}

const ICONS: Record<string, ReactNode> = {
  github: (
    <svg viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.9 2H22l-7.6 8.7L23 22h-6.6l-5.2-6.8L5.3 22H2.2l8.1-9.3L1.7 2h6.8l4.7 6.2L18.9 2Zm-1.2 18h1.8L6.4 3.9H4.5L17.7 20Z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-2.96-1.8-2.96-1.8 0-2.08 1.4-2.08 2.86V21h-4V9Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.28-.04-1.27-.12-2.42-.12-2.4 0-4.03 1.46-4.03 4.14v2.28H7.5V14h2.75v8h3.25Z" />
    </svg>
  ),
  email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <path d="m3.5 7 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
    </svg>
  )
};

const PLATFORM_LABELS: Record<string, string> = {
  github: 'GitHub',
  x: 'X',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  facebook: 'Facebook',
  email: 'Email',
  youtube: 'YouTube'
};

const DEFAULT_SOCIAL_ITEMS: SocialItem[] = [
  { platform: 'github' },
  { platform: 'x' },
  { platform: 'linkedin' },
  { platform: 'instagram' },
  { platform: 'facebook' },
  { platform: 'email' },
  { platform: 'youtube' }
];

const STYLE = `
.sfb-flip{transform-style:preserve-3d;transition:transform var(--sfb-dur) cubic-bezier(0.2,0.8,0.2,1) var(--sfb-delay,0ms)}
.social-flip:hover .sfb-flip,.sfb-item:focus-visible .sfb-flip{transform:rotateY(180deg)}
.sfb-face{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.sfb-back{transform:rotateY(180deg)}
.sfb-front{font-size:calc(var(--sfb-size) * 0.4)}
.sfb-tip{opacity:0;pointer-events:none;transform:translate(-50%,6px) scale(.9);transition:opacity 160ms ease,transform 200ms cubic-bezier(0.2,0.8,0.2,1)}
.sfb-tip::after{content:'';position:absolute;left:50%;bottom:-3px;width:7px;height:7px;border-radius:1px;background:inherit;transform:translateX(-50%) rotate(45deg)}
.sfb-item:hover .sfb-tip,.sfb-item:focus-visible .sfb-tip{opacity:1;transform:translate(-50%,0) scale(1)}
.sfb-line{animation:sfb-slide 2.8s linear infinite}
.sfb-line-bottom{animation-direction:reverse}
@keyframes sfb-slide{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){
.sfb-line{animation:none!important;opacity:.45!important}
.sfb-flip{transition:none!important;transform:none!important}
.sfb-face{transition:opacity 150ms ease}
.sfb-back{transform:none!important;opacity:0}
.social-flip:hover .sfb-front,.sfb-item:focus-visible .sfb-front{opacity:0}
.social-flip:hover .sfb-back,.sfb-item:focus-visible .sfb-back{opacity:1}
}`;

const SocialFlipButton: React.FC<SocialFlipButtonProps> = ({
  items = DEFAULT_SOCIAL_ITEMS,
  size = 44,
  radius = 12,
  gap = 8,
  stagger = 80,
  flipDuration = 650,
  labels = true,
  surfaceColor = '#ffffff',
  frontColor = '#f4f4f5',
  frontTextColor = '#18181b',
  backColor = '#111118',
  backTextColor = '#ffffff',
  accentColor = '#8b5cf6',
  className = ''
}) => {
  const list = Array.isArray(items) && items.length ? items : DEFAULT_SOCIAL_ITEMS;

  const cssVars = {
    '--sfb-size': `${size}px`,
    '--sfb-radius': `${radius}px`,
    '--sfb-gap': `${gap}px`,
    '--sfb-dur': `${flipDuration}ms`,
    '--sfb-surface': surfaceColor,
    '--sfb-front': frontColor,
    '--sfb-front-text': frontTextColor,
    '--sfb-back': backColor,
    '--sfb-back-text': backTextColor,
    '--sfb-accent': accentColor
  } as CSSProperties;

  return (
    <div
      className={`social-flip relative isolate inline-flex items-center justify-center gap-[var(--sfb-gap)] rounded-[calc(var(--sfb-radius)+10px)] border border-[color-mix(in_srgb,var(--sfb-accent)_22%,transparent)] bg-[var(--sfb-surface)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_20px_44px_-30px_rgba(0,0,0,0.55)]${className ? ` ${className}` : ''}`}
      style={cssVars}
    >
      <style>{STYLE}</style>
      <span className="pointer-events-none absolute -inset-px z-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
        <span className="sfb-line absolute left-0 top-0 h-px w-full bg-[linear-gradient(90deg,transparent,var(--sfb-accent),transparent)] opacity-70" />
        <span className="sfb-line sfb-line-bottom absolute bottom-0 left-0 h-px w-full bg-[linear-gradient(90deg,transparent,var(--sfb-accent),transparent)] opacity-70" />
      </span>

      {list.map((item, index) => {
        const platform = item.platform || 'github';
        const label = item.label || PLATFORM_LABELS[platform] || platform;
        const Tag = item.href ? 'a' : 'button';
        const linkProps = item.href
          ? { href: item.href, target: '_blank', rel: 'noopener noreferrer' }
          : { type: 'button' as const, onClick: item.onClick };

        return (
          <Tag
            key={`${platform}-${index}`}
            className="sfb-item relative z-[1] block h-[var(--sfb-size)] w-[var(--sfb-size)] cursor-pointer rounded-[var(--sfb-radius)] border-0 bg-transparent p-0 text-inherit no-underline outline-none [-webkit-tap-highlight-color:transparent] [perspective:700px] focus-visible:[outline:2px_solid_var(--sfb-accent)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--sfb-front-text)] contrast-more:outline-offset-2"
            style={{ '--sfb-delay': `${index * stagger}ms` } as CSSProperties}
            aria-label={label}
            {...linkProps}
          >
            <span className="sfb-flip absolute inset-0 block">
              <span
                className="sfb-face sfb-front absolute inset-0 grid place-items-center overflow-hidden rounded-[var(--sfb-radius)] bg-[var(--sfb-front)] font-bold leading-none text-[var(--sfb-front-text)] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]"
                aria-hidden="true"
              >
                {item.letter || label.charAt(0)}
              </span>
              <span
                className="sfb-face sfb-back absolute inset-0 grid place-items-center overflow-hidden rounded-[var(--sfb-radius)] bg-[var(--sfb-back)] text-[var(--sfb-back-text)] [&_svg]:block [&_svg]:h-[54%] [&_svg]:w-[54%]"
                aria-hidden="true"
              >
                {ICONS[platform] || ICONS.github}
              </span>
            </span>
            {labels ? (
              <span
                className="sfb-tip absolute bottom-[calc(100%+10px)] left-1/2 z-[5] whitespace-nowrap rounded-[7px] bg-[var(--sfb-back)] px-[9px] py-[5px] text-[11px] font-semibold leading-tight text-[var(--sfb-back-text)]"
                aria-hidden="true"
              >
                {label}
              </span>
            ) : null}
          </Tag>
        );
      })}
    </div>
  );
};

export default SocialFlipButton;
