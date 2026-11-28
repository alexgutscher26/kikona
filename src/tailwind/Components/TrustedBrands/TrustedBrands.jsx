'use client';

import { isValidElement } from 'react';

const KEYFRAMES =
  '@keyframes tb-scroll { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }';

const ROOT = 'flex w-full flex-col gap-7 text-inherit';
const TITLE = 'm-0 text-center text-xs font-medium uppercase tracking-[0.1em]';
const VIEWPORT = 'group relative w-full overflow-hidden';
const TRACK = 'flex w-max';
const ROW = 'm-0 flex list-none items-center motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:p-0';
const ITEM = 'group/item flex items-center';
const LINK = 'inline-flex items-center text-inherit no-underline';
const LOGO = 'inline-flex items-center text-[15px] font-semibold leading-none transition-[opacity,filter] duration-200';
const GRID =
  'm-0 grid list-none grid-cols-2 items-center justify-items-center p-0 sm:grid-cols-[repeat(var(--tb-columns),minmax(0,1fr))]';
const FADE = 'linear-gradient(90deg, transparent 0, #000 10%, #000 90%, transparent 100%)';

const normalize = entry =>
  entry && typeof entry === 'object' && !isValidElement(entry)
    ? { name: entry.name ?? 'logo', logo: entry.logo ?? entry.name ?? '', href: entry.href }
    : { name: typeof entry === 'string' ? entry : 'logo', logo: entry, href: undefined };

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
}) => {
  const items = logos.map(normalize);
  const spacing = `${Math.max(0, gap)}px`;
  const height = `${Math.max(8, logoHeight)}px`;
  const border = 'color-mix(in srgb, currentColor 14%, transparent)';
  const muted = tone === 'muted';

  const cell = (item, index, duplicate = false) => (
    <li
      key={`${item.name}-${index}`}
      className={ITEM}
      style={
        variant === 'outlined'
          ? {
              display: 'grid',
              width: '100%',
              height: '100%',
              padding: '30px 18px',
              placeItems: 'center',
              borderRight: `1px solid ${border}`,
              borderBottom: `1px solid ${border}`
            }
          : undefined
      }
    >
      {item.href ? (
        <a className={LINK} href={item.href} tabIndex={duplicate ? -1 : undefined}>
          <Logo item={item} height={height} muted={muted} />
        </a>
      ) : (
        <span className={LINK} role="img" aria-label={item.name}>
          <Logo item={item} height={height} muted={muted} />
        </span>
      )}
    </li>
  );

  return (
    <section className={`${ROOT} ${className}`.trim()} data-variant={variant} data-tone={tone} style={style}>
      <style>{KEYFRAMES}</style>
      {title ? (
        <p className={TITLE} style={{ color: 'color-mix(in srgb, currentColor 55%, transparent)' }}>
          {title}
        </p>
      ) : null}

      {variant === 'marquee' ? (
        <div className={VIEWPORT} style={fade ? { WebkitMaskImage: FADE, maskImage: FADE } : undefined}>
          <div
            className={`${TRACK} motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:animate-none ${
              pauseOnHover
                ? 'group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]'
                : ''
            }`.trim()}
            style={{
              animation: `tb-scroll ${Math.max(3, speed)}s linear infinite`,
              animationDirection: reverse ? 'reverse' : 'normal'
            }}
          >
            <ul className={ROW} style={{ gap: spacing, paddingRight: spacing }}>
              {items.map(cell)}
            </ul>
            <ul
              className={`${ROW} motion-reduce:hidden`.trim()}
              aria-hidden="true"
              style={{ gap: spacing, paddingRight: spacing }}
            >
              {items.map((item, index) => cell(item, index, true))}
            </ul>
          </div>
        </div>
      ) : (
        <ul
          className={GRID}
          style={{
            gridTemplateColumns: undefined,
            ['--tb-columns']: Math.min(6, Math.max(1, Math.round(columns))),
            gap: variant === 'outlined' ? 0 : spacing,
            ...(variant === 'outlined' ? { borderTop: `1px solid ${border}`, borderLeft: `1px solid ${border}` } : {})
          }}
        >
          {items.map(cell)}
        </ul>
      )}
    </section>
  );
};

const Logo = ({ item, height, muted }) => (
  <span
    className={`${LOGO} ${
      muted
        ? 'opacity-[0.55] grayscale group-hover/item:opacity-100 group-hover/item:grayscale-0 group-focus-within/item:opacity-100 group-focus-within/item:grayscale-0'
        : ''
    }`.trim()}
    style={{ height }}
  >
    {item.logo}
  </span>
);

export default TrustedBrands;
