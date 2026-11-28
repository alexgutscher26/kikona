'use client';

import { isValidElement, type CSSProperties, type ReactNode } from 'react';

import './TrustedBrands.css';

export type TrustedBrand = ReactNode | { name: string; logo?: ReactNode; href?: string };

interface TrustedBrandsProps {
  logos?: TrustedBrand[];
  title?: string | null;
  variant?: 'marquee' | 'grid' | 'outlined';
  columns?: number;
  tone?: 'muted' | 'full';
  speed?: number;
  pauseOnHover?: boolean;
  fade?: boolean;
  reverse?: boolean;
  gap?: number;
  logoHeight?: number;
  className?: string;
  style?: CSSProperties;
}

interface BrandConfig {
  name: string;
  logo: ReactNode;
  href?: string;
}

const normalize = (entry: TrustedBrand): BrandConfig =>
  entry && typeof entry === 'object' && !isValidElement(entry)
    ? {
        name: (entry as { name?: string }).name ?? 'logo',
        logo: (entry as { logo?: ReactNode }).logo ?? (entry as { name?: string }).name ?? '',
        href: (entry as { href?: string }).href
      }
    : { name: typeof entry === 'string' ? entry : 'logo', logo: entry as ReactNode };

const TrustedBrands = ({
  logos = [],
  title = 'Trusted by teams at',
  variant = 'marquee',
  columns = 5,
  tone = 'muted',
  speed = 28,
  pauseOnHover = true,
  fade = true,
  reverse = false,
  gap = 56,
  logoHeight = 24,
  className = '',
  style
}: TrustedBrandsProps) => {
  const items = logos.map(normalize);

  const cell = (item: BrandConfig, index: number, duplicate = false) => (
    <li key={`${item.name}-${index}`} className="trusted-brands__item">
      {item.href ? (
        <a className="trusted-brands__link" href={item.href} tabIndex={duplicate ? -1 : undefined}>
          <span className="trusted-brands__logo">{item.logo}</span>
        </a>
      ) : (
        <span className="trusted-brands__link" role="img" aria-label={item.name}>
          <span className="trusted-brands__logo">{item.logo}</span>
        </span>
      )}
    </li>
  );

  const spacing = `${Math.max(0, gap)}px`;

  return (
    <section
      className={`trusted-brands ${className}`.trim()}
      data-variant={variant}
      data-tone={tone}
      style={{ '--tb-height': `${Math.max(8, logoHeight)}px`, ...style } as CSSProperties}
    >
      {title ? <p className="trusted-brands__title">{title}</p> : null}

      {variant === 'marquee' ? (
        <div className="trusted-brands__viewport" data-fade={fade} data-pause={pauseOnHover}>
          <div
            className="trusted-brands__track"
            data-reverse={reverse}
            style={{ '--tb-gap': spacing, '--tb-speed': `${Math.max(3, speed)}s` } as CSSProperties}
          >
            <ul className="trusted-brands__row">{items.map(cell)}</ul>
            <ul className="trusted-brands__row" aria-hidden="true">
              {items.map((item, index) => cell(item, index, true))}
            </ul>
          </div>
        </div>
      ) : (
        <ul
          className="trusted-brands__grid"
          style={{ '--tb-columns': Math.min(6, Math.max(1, Math.round(columns))), gap: spacing } as CSSProperties}
        >
          {items.map(cell)}
        </ul>
      )}
    </section>
  );
};

export default TrustedBrands;
