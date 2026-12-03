'use client';

import React, { type CSSProperties, type ReactNode } from 'react';

import './SocialFlipButton.css';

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
    <div className={`social-flip${className ? ` ${className}` : ''}`} style={cssVars}>
      <span className="social-flip__frame" aria-hidden="true">
        <span className="social-flip__line social-flip__line--top" />
        <span className="social-flip__line social-flip__line--bottom" />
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
            className="social-flip__item"
            style={{ '--sfb-delay': `${index * stagger}ms` } as CSSProperties}
            aria-label={label}
            {...linkProps}
          >
            <span className="social-flip__flip">
              <span className="social-flip__face social-flip__face--front" aria-hidden="true">
                {item.letter || label.charAt(0)}
              </span>
              <span className="social-flip__face social-flip__face--back" aria-hidden="true">
                {ICONS[platform] || ICONS.github}
              </span>
            </span>
            {labels ? (
              <span className="social-flip__tooltip" aria-hidden="true">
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
