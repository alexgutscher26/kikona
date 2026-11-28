'use client';

import type { CSSProperties, ReactNode } from 'react';

import './Breadcrumbs.css';

export type BreadcrumbSeparator = 'chevron' | 'slash' | 'dot' | 'arrow';
export type BreadcrumbVariant = 'plain' | 'pill';
export type BreadcrumbSize = 'sm' | 'md' | 'lg';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: ReactNode;
}

export interface BreadcrumbsProps {
  items?: (BreadcrumbItem | string)[];
  separator?: BreadcrumbSeparator;
  variant?: BreadcrumbVariant;
  size?: BreadcrumbSize;
  className?: string;
  style?: CSSProperties;
}

const Chevron = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <path
      d="M5.5 3 9.5 7.5 5.5 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <path
      d="M2.5 7.5h9.5M8.5 4 12 7.5 8.5 11"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const normalize = (item: BreadcrumbItem | string): BreadcrumbItem =>
  typeof item === 'string' ? { label: item } : { label: item?.label ?? '', href: item?.href, icon: item?.icon };

const Breadcrumbs = ({
  items = [],
  separator = 'chevron',
  variant = 'plain',
  size = 'md',
  className = '',
  style
}: BreadcrumbsProps) => {
  const trail = items.map(normalize);

  const mark =
    separator === 'slash' ? (
      <span className="crumb-trail__glyph">/</span>
    ) : separator === 'dot' ? (
      <span className="crumb-trail__glyph">•</span>
    ) : separator === 'arrow' ? (
      <Arrow />
    ) : (
      <Chevron />
    );

  return (
    <nav
      className={`crumb-trail ${className}`.trim()}
      data-variant={variant}
      data-size={size}
      style={style}
      aria-label="Breadcrumb"
    >
      <ol className="crumb-trail__list">
        {trail.map((item, index) => {
          const current = index === trail.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="crumb-trail__item">
              {current ? (
                <span className="crumb-trail__current" aria-current="page">
                  {item.icon ? <span className="crumb-trail__icon">{item.icon}</span> : null}
                  {item.label}
                </span>
              ) : item.href ? (
                <a className="crumb-trail__link" href={item.href}>
                  {item.icon ? <span className="crumb-trail__icon">{item.icon}</span> : null}
                  {item.label}
                </a>
              ) : (
                <span className="crumb-trail__link">
                  {item.icon ? <span className="crumb-trail__icon">{item.icon}</span> : null}
                  {item.label}
                </span>
              )}
              {current ? null : (
                <span className="crumb-trail__sep" aria-hidden="true">
                  {mark}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
