'use client';

import { useMemo, type CSSProperties } from 'react';

import './FlipText.css';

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
    '--flip-text-iteration': loop ? 'infinite' : '1',
    '--flip-text-perspective': `${Math.max(120, perspective)}px`,
    '--flip-text-font-size': typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
    '--flip-text-font-weight': fontWeight,
    '--flip-text-color': color,
    ...style
  } as CSSProperties;

  return (
    <span className={`flip-text ${className}`.trim()} style={rootStyle} data-axis={safeAxis}>
      <span className="flip-text-sr-only">{text}</span>
      <span className="flip-text-visual" aria-hidden="true">
        {words.map((chars, wordIndex) => (
          <span className="flip-text-word" key={`word-${wordIndex}`}>
            {chars.map(char => (
              <span
                className="flip-text-char"
                key={char.key}
                style={{ '--flip-text-delay': `${char.delay}s` } as CSSProperties}
              >
                <span className="flip-text-face flip-text-face--front">{char.glyph}</span>
                <span className="flip-text-face flip-text-face--back" aria-hidden="true">
                  {char.glyph}
                </span>
              </span>
            ))}
            {wordIndex < words.length - 1 ? (
              <span className="flip-text-separator">{separator === ' ' ? '\u00A0' : separator}</span>
            ) : null}
          </span>
        ))}
      </span>
    </span>
  );
};

export default FlipText;
