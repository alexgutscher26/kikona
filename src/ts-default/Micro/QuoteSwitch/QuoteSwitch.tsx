'use client';

import React, { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

import './QuoteSwitch.css';

export interface QuoteLanguage {
  code: string;
  label: string;
  quote: string;
  author: string;
}

export interface QuoteSwitchProps {
  languages?: QuoteLanguage[];
  defaultCode?: string;
  code?: string;
  onCodeChange?: (code: string) => void;
  fontSize?: number;
  authorSize?: number;
  labelSize?: number;
  duration?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export const QUOTE_LANGUAGES: QuoteLanguage[] = [
  {
    code: 'EN',
    label: 'EN',
    quote: '“It always seems impossible until it’s done.”',
    author: 'Nelson Mandela'
  },
  {
    code: 'HI',
    label: 'HI',
    quote: '“यह हमेशा असंभव लगता है, जब तक कि वह हो न जाए।”',
    author: 'नेल्सन मंडेला'
  },
  {
    code: 'JA',
    label: 'JA',
    quote: '「物事はやり遂げるまでは、いつも不可能に見える。」',
    author: 'ネルソン・マンデラ'
  },
  {
    code: 'ES',
    label: 'ES',
    quote: '«Siempre parece imposible hasta que se hace.»',
    author: 'Nelson Mandela'
  }
];

const QuoteSwitch: React.FC<QuoteSwitchProps> = ({
  languages = QUOTE_LANGUAGES,
  defaultCode = 'EN',
  code,
  onCodeChange,
  fontSize = 24,
  authorSize = 14,
  labelSize = 12,
  duration = 320,
  color = 'currentColor',
  className = '',
  style
}) => {
  const [internal, setInternal] = useState(defaultCode);
  const activeCode = code ?? internal;
  const items = languages.length ? languages : QUOTE_LANGUAGES;
  const activeIndex = Math.max(
    0,
    items.findIndex(item => item.code === activeCode)
  );
  const active = items[activeIndex];

  const trackRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const measure = () => {
      const el = buttonsRef.current[activeIndex];
      if (!el) return;
      const next = { x: el.offsetLeft, width: el.offsetWidth };
      setPill(prev => (prev && prev.x === next.x && prev.width === next.width ? prev : next));
    };
    measure();
    if (!track) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    buttonsRef.current.forEach(button => button && ro.observe(button));
    return () => ro.disconnect();
  }, [activeIndex, items]);

  const select = (item: QuoteLanguage, index: number, focus: boolean) => {
    if (focus) buttonsRef.current[index]?.focus();
    if (index === activeIndex) return;
    if (code === undefined) setInternal(item.code);
    onCodeChange?.(item.code);
  };

  const step = (delta: number) => {
    const next = (activeIndex + delta + items.length) % items.length;
    select(items[next], next, true);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      select(items[0], 0, true);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = items.length - 1;
      select(items[last], last, true);
    }
  };

  return (
    <div
      className={`quote-switch${className ? ` ${className}` : ''}`}
      style={
        {
          '--qs-font-size': `${fontSize}px`,
          '--qs-author-size': `${authorSize}px`,
          '--qs-label-size': `${labelSize}px`,
          '--qs-duration': `${duration}ms`,
          '--qs-color': color,
          ...style
        } as CSSProperties
      }
    >
      <figure className="quote-switch__figure" aria-live="polite">
        <blockquote
          key={active.code}
          className="quote-switch__quote"
          lang={active.code.toLowerCase()}
          data-animate={duration > 0 ? '' : undefined}
        >
          {active.quote}
        </blockquote>
        <figcaption className="quote-switch__author">
          <span aria-hidden="true">— </span>
          {active.author}
        </figcaption>
      </figure>
      <div
        ref={trackRef}
        className="quote-switch__switch"
        role="radiogroup"
        aria-label="Quote language"
        data-ready={pill ? '' : undefined}
        onKeyDown={onKeyDown}
      >
        <span
          className="quote-switch__pill"
          aria-hidden="true"
          style={pill ? { width: pill.width, transform: `translateX(${pill.x}px)` } : undefined}
        />
        {items.map((item, index) => (
          <button
            key={item.code}
            ref={el => {
              buttonsRef.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={index === activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            className="quote-switch__option"
            onClick={() => select(item, index, false)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuoteSwitch;
