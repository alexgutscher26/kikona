'use client';

import type { CSSProperties, ReactNode } from 'react';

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

const SIZES = {
  sm: { font: 12, padY: 4, padX: 9, gap: 6 },
  md: { font: 13, padY: 5, padX: 11, gap: 7 },
  lg: { font: 14.5, padY: 6, padX: 13, gap: 8 }
};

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
  const metrics = SIZES[size] ?? SIZES.md;
  const chipped = variant === 'pill';

  const chip: CSSProperties | null = chipped
    ? {
        padding: `${metrics.padY}px ${metrics.padX}px`,
        border: '1px solid color-mix(in srgb, currentColor 12%, transparent)',
        backgroundColor: 'color-mix(in srgb, currentColor 8%, transparent)'
      }
    : null;

  const mark =
    separator === 'slash' ? (
      <span className="text-[0.95em] leading-none">/</span>
    ) : separator === 'dot' ? (
      <span className="text-[0.95em] leading-none">•</span>
    ) : separator === 'arrow' ? (
      <Arrow />
    ) : (
      <Chevron />
    );

  return (
    <nav
      className={`max-w-full text-inherit ${className}`.trim()}
      data-variant={variant}
      data-size={size}
      style={{ fontSize: metrics.font, ...style }}
      aria-label="Breadcrumb"
    >
      <ol className="m-0 flex list-none flex-wrap items-center p-0" style={{ gap: metrics.gap }}>
        {trail.map((item, index) => {
          const current = index === trail.length - 1;
          return (
            <li
              key={`${item.label}-${index}`}
              className="inline-flex min-w-0 items-center"
              style={{ gap: metrics.gap }}
            >
              {current ? (
                <span
                  className="inline-flex min-w-0 items-center gap-1.5 font-medium whitespace-nowrap text-current"
                  style={{ ...chip, backgroundColor: 'color-mix(in srgb, currentColor 16%, transparent)' }}
                  aria-current="page"
                >
                  {item.icon ? <Icon>{item.icon}</Icon> : null}
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-full whitespace-nowrap no-underline opacity-60 transition-opacity duration-150 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
                  style={chip}
                  href={item.href}
                >
                  {item.icon ? <Icon>{item.icon}</Icon> : null}
                  {item.label}
                </a>
              ) : (
                <span
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-full whitespace-nowrap opacity-60"
                  style={chip}
                >
                  {item.icon ? <Icon>{item.icon}</Icon> : null}
                  {item.label}
                </span>
              )}
              {current ? null : (
                <span
                  className="inline-flex items-center justify-center select-none"
                  style={{ color: 'color-mix(in srgb, currentColor 32%, transparent)' }}
                  aria-hidden="true"
                >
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

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center [&>svg]:block [&>svg]:h-[1.05em] [&>svg]:w-[1.05em]">{children}</span>
);

export default Breadcrumbs;
