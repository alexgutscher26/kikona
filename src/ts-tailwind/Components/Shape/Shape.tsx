'use client';

import { useId, type CSSProperties } from 'react';

const PATHS = {
  blob: 'M195.7 100C198.1 116.9 188.7 143 176.9 155.9C165.2 168.8 142.1 174 125.1 177.4C108.2 180.8 90.7 180.9 75.2 176.2C59.8 171.5 42.5 161.9 32.2 149.2C21.9 136.5 14.9 117.4 13.5 100C12.1 82.6 14.1 59.1 23.8 44.6C33.5 30.2 55.3 16 71.8 13.3C88.4 10.7 108.1 21.8 123.2 28.7C138.3 35.6 150.4 42.7 162.5 54.6C174.6 66.5 193.3 83.1 195.7 100Z',
  squircle:
    'M190 100C190 112.3 191.7 124.4 189.3 137C187 149.6 184.4 167 175.7 175.7C167 184.4 149.6 187 137 189.3C124.4 191.7 112.3 190 100 190C87.7 190 75.6 191.7 63 189.3C50.4 187 33 184.4 24.3 175.7C15.6 167 13 149.6 10.7 137C8.3 124.4 10 112.3 10 100C10 87.7 8.3 75.6 10.7 63C13 50.4 15.6 33 24.3 24.3C33 15.6 50.4 13 63 10.7C75.6 8.3 87.7 10 100 10C112.3 10 124.4 8.3 137 10.7C149.6 13 167 15.6 175.7 24.3C184.4 33 187 50.4 189.3 63C191.7 75.6 190 87.7 190 100Z',
  flower:
    'M194 100C194 104.9 188.4 110.9 182.7 114.6C177.1 118.2 166.1 119.8 160.1 121.9C154.1 124 148.6 123.8 146.8 127C144.9 130.2 147.8 134.9 149 141.1C150.2 147.4 154.3 157.6 154 164.3C153.7 171.1 151.2 179 147 181.4C142.8 183.8 134.7 182 128.7 178.9C122.7 175.9 115.9 167.2 111.1 163C106.3 158.9 103.7 154 100 154C96.3 154 93.7 158.9 88.9 163C84.1 167.2 77.3 175.9 71.3 178.9C65.3 182 57.2 183.8 53 181.4C48.8 179 46.3 171.1 46 164.3C45.7 157.6 49.8 147.4 51 141.1C52.2 134.9 55.1 130.2 53.2 127C51.4 123.8 45.9 124 39.9 121.9C33.9 119.8 22.9 118.2 17.3 114.6C11.6 110.9 6 104.9 6 100C6 95.1 11.6 89.1 17.3 85.4C22.9 81.8 33.9 80.2 39.9 78.1C45.9 76 51.4 76.2 53.2 73C55.1 69.8 52.2 65.1 51 58.9C49.8 52.6 45.7 42.4 46 35.7C46.3 28.9 48.8 21 53 18.6C57.2 16.2 65.3 18 71.3 21.1C77.3 24.1 84.1 32.8 88.9 37C93.7 41.1 96.3 46 100 46C103.7 46 106.3 41.1 111.1 37C115.9 32.8 122.7 24.1 128.7 21.1C134.7 18 142.8 16.2 147 18.6C151.2 21 153.7 28.9 154 35.7C154.3 42.4 150.2 52.6 149 58.9C147.8 65.1 144.9 69.8 146.8 73C148.6 76.2 154.1 76 160.1 78.1C166.1 80.2 177.1 81.8 182.7 85.4C188.4 89.1 194 95.1 194 100Z',
  star: 'M100 6L124.7 66L189.4 71L139.9 113L155.3 176L100 142L44.7 176L60.1 113L10.6 71L75.3 66Z',
  capsule:
    'M148 48L161.5 49.8L174 55L184.8 63.2L193 74L198.2 86.5L200 100L198.2 113.5L193 126L184.8 136.8L174 145L161.5 150.2L148 152L52 152L38.5 150.2L26 145L15.2 136.8L7 126L1.8 113.5L0 100L1.8 86.5L7 74L15.2 63.2L26 55L38.5 49.8L52 48Z',
  arch: 'M12 104L13.7 86.8L18.7 70.3L26.8 55.1L37.8 41.8L51.1 30.8L66.3 22.7L82.8 17.7L100 16L117.2 17.7L133.7 22.7L148.9 30.8L162.2 41.8L173.2 55.1L181.3 70.3L186.3 86.8L188 104L188 186L12 186Z',
  pebble:
    'M188 100C188.8 113.5 192.5 130.5 186.9 141.8C181.3 153.2 165.7 161.6 154.4 168.2C143 174.7 130.8 178.6 118.5 181.2C106.3 183.7 94.5 183.8 81 183.4C67.4 183 49 185.6 37.1 178.9C25.2 172.3 13.8 156.7 9.7 143.5C5.5 130.4 10.1 113.6 12 100C13.9 86.4 15.2 72.9 21.2 62.1C27.2 51.2 38.2 43 48 34.7C57.8 26.4 67.9 16.4 80 12.2C92.1 8.1 107.2 7.8 120.6 9.8C134 11.9 150 16 160.3 24.4C170.5 32.9 177.3 47.9 181.9 60.5C186.6 73.1 187.2 86.5 188 100Z',
  wave: 'M12 64L26.7 73.9L41.3 78L56 73.9L70.7 64L85.3 54.1L100 50L114.7 54.1L129.3 64L144 73.9L158.7 78L173.3 73.9L188 64L188 149L188 123L173.3 130.4L158.7 141.1L144 148.8L129.3 149L114.7 141.6L100 130.9L85.3 123.2L70.7 123L56 130.4L41.3 141.1L26.7 148.8L12 149Z',
  shield:
    'M100 10C112.7 10 126 12 138 16C150 20 164.3 24.3 172 34C179.7 43.7 184.3 59.3 184 74C183.7 88.7 177.7 108 170 122C162.3 136 149.7 146.3 138 158C126.3 169.7 112.7 192 100 192C87.3 192 73.7 169.7 62 158C50.3 146.3 37.7 136 30 122C22.3 108 16.3 88.7 16 74C15.7 59.3 20.3 43.7 28 34C35.7 24.3 50 20 62 16C74 12 87.3 10 100 10Z',
  leaf: 'M100 8C150 42 184 88 184 128c0 34-30 64-84 64-30 0-52-14-64-32 52-8 84-46 84-96 0-20-8-40-20-56Z',
  gear: 'M192 100L171.4 109.4L169.5 118.6L166.5 127.6L179.7 146L157.1 143.8L150.9 150.9L143.8 157.1L146 179.7L127.6 166.5L118.6 169.5L109.4 171.4L100 192L90.6 171.4L81.4 169.5L72.4 166.5L54 179.7L56.2 157.1L49.1 150.9L42.9 143.8L20.3 146L33.5 127.6L30.5 118.6L28.6 109.4L8 100L28.6 90.6L30.5 81.4L33.5 72.4L20.3 54L42.9 56.2L49.1 49.1L56.2 42.9L54 20.3L72.4 33.5L81.4 30.5L90.6 28.6L100 8L109.4 28.6L118.6 30.5L127.6 33.5L146 20.3L143.8 42.9L150.9 49.1L157.1 56.2L179.7 54L166.5 72.4L169.5 81.4L171.4 90.6Z',
  hexagon: 'M100 10L177.9 55L177.9 145L100 190L22.1 145L22.1 55Z'
};

export interface ShapeProps {
  name?: string;
  size?: number;
  variant?: 'solid' | 'outline' | 'gradient';
  color?: string;
  accent?: string;
  rotate?: number;
  animate?: 'still' | 'breathe';
  speed?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const KEYFRAMES = `@keyframes shape-breathe { 0%, 100% { transform: scale(1) rotate(0deg); } 50% { transform: scale(1.06) rotate(3deg); } }
@media (prefers-reduced-motion: reduce) { .shape-canvas { animation: none !important; } }`;

const Shape = ({
  name = 'blob',
  size = 180,
  variant = 'solid',
  color = 'currentColor',
  accent = '#38bdf8',
  rotate = 0,
  animate = 'breathe',
  speed = 6,
  strokeWidth = 2,
  label = '',
  className = '',
  style
}: ShapeProps) => {
  const gradientId = `shape-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const outline = variant === 'outline';
  const gradient = variant === 'gradient';

  return (
    <span
      className={`inline-flex select-none leading-none ${className}`.trim()}
      style={{ width: size, height: size, transform: `rotate(${rotate}deg)`, color, ...style }}
      data-animate={animate}
      data-shape={name}
    >
      <style>{KEYFRAMES}</style>
      <svg
        className="shape-canvas block h-full w-full overflow-visible"
        viewBox="0 0 200 200"
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
        focusable="false"
        style={
          animate === 'breathe'
            ? {
                animation: `shape-breathe ${Math.max(1, speed)}s cubic-bezier(0.23, 1, 0.32, 1) infinite`,
                transformOrigin: '50% 50%'
              }
            : undefined
        }
      >
        {gradient && (
          <defs>
            <linearGradient id={gradientId} x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={accent} />
            </linearGradient>
          </defs>
        )}
        <path
          d={PATHS[name] ?? PATHS.blob}
          fill={outline ? 'none' : gradient ? `url(#${gradientId})` : color}
          stroke={outline ? color : undefined}
          strokeWidth={outline ? strokeWidth : undefined}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};

export default Shape;
