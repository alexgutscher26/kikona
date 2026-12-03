'use client';

import React, { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type MorphButtonSize = 'sm' | 'md' | 'lg';
export type MorphButtonState = 'idle' | 'loading' | 'success';

export interface MorphButtonProps {
  children?: ReactNode;
  loadingLabel?: ReactNode;
  successLabel?: ReactNode;
  size?: MorphButtonSize;
  radius?: number;
  background?: string;
  textColor?: string;
  accentColor?: string;
  loadingDuration?: number;
  successHold?: number;
  disabled?: boolean;
  onAction?: () => void;
  className?: string;
}

const PAD: Record<MorphButtonSize, number> = { sm: 16, md: 24, lg: 30 };

const SIZES: Record<MorphButtonSize, string> = {
  sm: 'h-9 text-[13px]',
  md: 'h-11 text-[15px]',
  lg: 'h-[52px] text-[17px]'
};

const STYLE = `
@keyframes mb2-spin{to{transform:rotate(1turn)}}
@keyframes mb2-draw{to{stroke-dashoffset:0}}
.mb2-check{stroke-dasharray:18;stroke-dashoffset:18;animation:mb2-draw 420ms cubic-bezier(0.22,1,0.36,1) forwards}
@media (prefers-reduced-motion:reduce){
.mb2-root{transition:background-color 240ms ease!important}
.mb2-check{animation:none!important;stroke-dashoffset:0}
.mb2-spinner{animation-duration:1600ms!important}
}`;

const MorphButton: React.FC<MorphButtonProps> = ({
  children = 'Generate',
  loadingLabel = 'Working',
  successLabel = 'Done',
  size = 'md',
  radius = 999,
  background = '#111118',
  textColor = '#f8fafc',
  accentColor = '#8b5cf6',
  loadingDuration = 1600,
  successHold = 1200,
  disabled = false,
  onAction,
  className = ''
}) => {
  const [state, setState] = useState<MorphButtonState>('idle');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    []
  );

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const inner = innerRef.current;
    if (!button || !inner) return undefined;
    const pad = PAD[size] ?? PAD.md;
    const sync = () => {
      button.style.width = `${inner.offsetWidth + pad * 2}px`;
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [size]);

  const handleClick = () => {
    if (disabled || state !== 'idle') return;
    setState('loading');
    timers.current.push(
      window.setTimeout(() => {
        setState('success');
        onAction?.();
        timers.current.push(window.setTimeout(() => setState('idle'), successHold));
      }, loadingDuration)
    );
  };

  const label = state === 'loading' ? loadingLabel : state === 'success' ? successLabel : children;

  const cssVars = {
    '--mb2-radius': `${radius}px`,
    '--mb2-bg': background,
    '--mb2-text': textColor,
    '--mb2-accent': accentColor
  } as CSSProperties;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-busy={state === 'loading'}
      className={`mb2-root group relative inline-flex cursor-pointer touch-manipulation select-none items-center justify-center overflow-hidden border-0 font-semibold leading-none tracking-[0.01em] outline-none [-webkit-tap-highlight-color:transparent] [border-radius:var(--mb2-radius)] [background:var(--mb2-bg)] [color:var(--mb2-text)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.1),0_12px_28px_-16px_rgba(0,0,0,0.75)] [transition:width_380ms_cubic-bezier(0.22,1,0.36,1),background-color_240ms_ease,box-shadow_240ms_ease,transform_200ms_ease] hover:-translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:[outline:2px_solid_var(--mb2-accent)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--mb2-text)] data-[state=loading]:cursor-progress data-[state=loading]:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.1),0_0_0_4px_color-mix(in_srgb,var(--mb2-accent)_16%,transparent)] data-[state=success]:[background:color-mix(in_srgb,var(--mb2-bg)_82%,var(--mb2-accent))] ${SIZES[size] || SIZES.md}${className ? ` ${className}` : ''}`}
      data-state={state}
      style={cssVars}
      onClick={handleClick}
    >
      <style>{STYLE}</style>
      <span ref={innerRef} className="inline-flex items-center gap-2 whitespace-nowrap" aria-live="polite">
        {state === 'loading' ? (
          <span className="inline-flex h-4 w-4 flex-none items-center justify-center" aria-hidden="true">
            <span className="mb2-spinner h-3.5 w-3.5 rounded-full border-2 border-[color-mix(in_srgb,var(--mb2-accent)_30%,transparent)] border-t-[var(--mb2-accent)] [animation:mb2-spin_700ms_linear_infinite]" />
          </span>
        ) : null}
        {state === 'success' ? (
          <span className="inline-flex h-4 w-4 flex-none items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <path
                className="mb2-check"
                d="M3.2 8.4l3.1 3.1 6.5-6.9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
        <span>{label}</span>
      </span>
    </button>
  );
};

export default MorphButton;
