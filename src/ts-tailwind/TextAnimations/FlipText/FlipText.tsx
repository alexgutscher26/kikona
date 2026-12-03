'use client';

import { useMemo, type CSSProperties } from 'react';

type Axis = 'x' | 'y';

export interface FlipTextProps {
  text?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  loop?: boolean;
  together?: boolean;
  axis?: Axis;
  separator?: string;
  perspective?: number;
  fontSize?: string | number;
  fontWeight?: string | number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

const AXES: Axis[] = ['x', 'y'];
const TIMING = 'cubic-bezier(0.65, 0.05, 0.36, 1)';

const KEYFRAMES = `
@keyframes flip-text-turn-x { 0% { transform: rotateX(0deg); } 25%, 100% { transform: rotateX(90deg); } }
@keyframes flip-text-turn-y { 0% { transform: rotateY(0deg); } 25%, 100% { transform: rotateY(-90deg); } }
@keyframes flip-text-fade-out { 0% { opacity: 1; } 26%, 100% { opacity: 0; } }
@keyframes flip-text-fade-in { 0%, 24% { opacity: 0; } 30%, 100% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .flip-text-char,
  .flip-text-face { animation: none !important; }
  .flip-text-face--front { opacity: 1; }
  .flip-text-face--back { opacity: 0; }
}
`;

const CHAR_CLASS =
  'flip-text-char relative inline-block h-[1.2em] leading-[1.2em] align-middle [transform-style:preserve-3d]';
const FACE_CLASS = 'flip-text-face flex h-full w-full items-center justify-center [backface-visibility:hidden]';
const BACK_CLASS = `${FACE_CLASS} flip-text-face--back absolute left-0 top-0`;

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const FlipText = ({
  text = 'Flip into view',
  duration = 2.2,
  delay = 0,
  stagger = 0.25,
  loop = true,
  together = false,
  axis = 'x',
  separator = ' ',
  perspective = 500,
  fontSize = 76,
  fontWeight = 800,
  color = 'currentColor',
  className = '',
  style = {}
}: FlipTextProps) => {
  const safeDuration = Math.max(0.2, duration);
  const safeDelay = Math.max(0, delay);
  const safeStagger = clamp(stagger, 0, 1);
  const safeAxis: Axis = AXES.includes(axis) ? axis : 'x';
  const iteration = loop ? 'infinite' : '1';

  const words = useMemo(() => {
    const parts = separator ? text.split(separator) : [text];
    const total = Math.max(1, Array.from(text).length);
    let index = 0;

    return parts.map(part => {
      const chars = Array.from(part).map(char => {
        const wave = together ? 0 : Math.sin((index / total) * (Math.PI / 2)) * safeStagger * safeDuration;
        const charDelay = safeDelay + wave;
        index += 1;
        return {
          key: `${index}-${char}`,
          glyph: char === ' ' ? '\u00A0' : char,
          delay: charDelay
        };
      });

      index += separator ? Array.from(separator).length : 0;
      return chars;
    });
  }, [text, separator, together, safeStagger, safeDuration, safeDelay]);

  const rootStyle = {
    '--flip-text-duration': `${safeDuration}s`,
    '--flip-text-iteration': iteration,
    '--flip-text-perspective': `${Math.max(120, perspective)}px`,
    '--flip-text-font-size': typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
    '--flip-text-font-weight': fontWeight,
    '--flip-text-color': color,
    ...style
  } as CSSProperties;

  return (
    <span
      className={`inline-block whitespace-pre-wrap leading-[1.2] [perspective:var(--flip-text-perspective)] ${className}`.trim()}
      style={rootStyle}
      data-axis={safeAxis}
    >
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {words.map((chars, wordIndex) => (
          <span
            className="inline-block whitespace-nowrap [perspective:var(--flip-text-perspective)]"
            key={`word-${wordIndex}`}
          >
            {chars.map(char => {
              const timing = `${safeDuration}s ${char.delay}s ${iteration} ${TIMING} both`;
              return (
                <span
                  className={CHAR_CLASS}
                  key={char.key}
                  style={{ animation: `flip-text-turn-${safeAxis} ${timing}` } as CSSProperties}
                >
                  <span
                    className={FACE_CLASS}
                    style={
                      {
                        animation: `flip-text-fade-out ${timing}`,
                        transform: 'translateZ(0.6em)'
                      } as CSSProperties
                    }
                  >
                    {char.glyph}
                  </span>
                  <span
                    className={BACK_CLASS}
                    style={
                      {
                        animation: `flip-text-fade-in ${timing}`,
                        transform:
                          safeAxis === 'y' ? 'rotateY(90deg) translateZ(0.6em)' : 'rotateX(-90deg) translateZ(0.6em)'
                      } as CSSProperties
                    }
                  >
                    {char.glyph}
                  </span>
                </span>
              );
            })}
            {wordIndex < words.length - 1 ? (
              <span className="inline-block">{separator === ' ' ? '\u00A0' : separator}</span>
            ) : null}
          </span>
        ))}
      </span>
      <style>{KEYFRAMES}</style>
    </span>
  );
};

export default FlipText;
