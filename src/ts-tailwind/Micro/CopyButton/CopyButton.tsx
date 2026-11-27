'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type CopyButtonSize = 'sm' | 'md' | 'lg';

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  resetDelay?: number;
  size?: CopyButtonSize;
  disabled?: boolean;
  dark?: boolean;
  className?: string;
  buttonClassName?: string;
  labelClassName?: string;
  onCopy?: (value: string) => void;
}

const legacyCopy = (text: string) => {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-9999px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('Copy failed');
};

const writeClipboard = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the selection-based copy when permission is denied.
    }
  }
  legacyCopy(text);
};

const SIZES: Record<string, string> = {
  sm: 'h-[38px] gap-2 rounded-[10px] px-3.5 text-[13px]',
  md: 'h-11 gap-[9px] rounded-xl px-[18px] text-sm',
  lg: 'h-[52px] gap-[11px] rounded-[14px] px-[22px] text-[15px]'
};

const ICONS: Record<string, string> = {
  sm: 'h-[15px] w-[15px]',
  md: 'h-[18px] w-[18px]',
  lg: 'h-5 w-5'
};

const CopyButton: React.FC<CopyButtonProps> = ({
  value,
  label = 'Copy link',
  copiedLabel = 'Copied',
  resetDelay = 1600,
  size = 'md',
  disabled = false,
  dark = false,
  className = '',
  buttonClassName = '',
  labelClassName = '',
  onCopy
}) => {
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copy = async () => {
    if (disabled) return;
    try {
      await writeClipboard(value ?? '');
    } catch {
      return;
    }
    setCopied(true);
    setBurst(count => count + 1);
    onCopy?.(value ?? '');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), resetDelay);
  };

  const tone = copied
    ? 'border-white/20 bg-[#0f9f6e] text-white hover:bg-[#0d8f63]'
    : dark
      ? 'border-black/[0.08] bg-[#fafafa] text-[#18181b] hover:bg-[#e7e7e9]'
      : 'border-white/10 bg-[#18181b] text-[#fafafa] hover:bg-[#27272a]';

  return (
    <span className={`relative inline-flex${className ? ` ${className}` : ''}`} data-dark={dark ? '' : undefined}>
      <button
        type="button"
        className={`relative inline-flex cursor-pointer select-none items-center justify-center overflow-visible border font-semibold tracking-[-0.01em] leading-none outline-none transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#a78bfa] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:active:scale-100 ${SIZES[size] ?? SIZES.md} ${tone} ${buttonClassName}`}
        data-size={size}
        data-copied={copied ? '' : undefined}
        disabled={disabled}
        aria-label={copied ? copiedLabel : label}
        onClick={copy}
      >
        {copied && !reduce ? (
          <motion.span
            key={burst}
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] border-[1.5px] border-[#10b981]/65"
            initial={{ opacity: 0.55, scale: 0.86 }}
            animate={{ opacity: 0, scale: 1.36 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            aria-hidden="true"
          />
        ) : null}

        <span
          className={`relative z-10 grid flex-none place-items-center ${ICONS[size] ?? ICONS.md}`}
          aria-hidden="true"
        >
          <svg
            className="h-full w-full overflow-visible fill-none [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
            viewBox="0 0 24 24"
            fill="none"
          >
            <g
              className={`origin-center transition-[opacity,transform] duration-200 ${
                copied ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
              }`}
            >
              <rect x="8.5" y="8.5" width="11" height="11" rx="2.4" />
              <path d="M15.5 8.5V6.4A2.4 2.4 0 0 0 13.1 4H6.4A2.4 2.4 0 0 0 4 6.4v6.7a2.4 2.4 0 0 0 2.4 2.4h2.1" />
            </g>
            <path
              className={`[stroke-dasharray:1] [stroke-dashoffset:1] [stroke-width:2.4] transition-[stroke-dashoffset] delay-75 duration-300 ${
                copied ? '[stroke-dashoffset:0]' : ''
              }`}
              d="M5.2 12.7 9.2 16.7 18.9 7.1"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
            />
          </svg>
        </span>

        <span className={`relative z-10 inline-grid${labelClassName ? ` ${labelClassName}` : ''}`}>
          <span
            className={`[grid-area:1/1] transition-[opacity,transform] duration-200 ${
              copied ? 'translate-y-1 opacity-0' : 'translate-y-0 opacity-100'
            }`}
            aria-hidden={copied}
          >
            {label}
          </span>
          <span
            className={`[grid-area:1/1] transition-[opacity,transform] duration-200 ${
              copied ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
            }`}
            aria-hidden={!copied}
          >
            {copiedLabel}
          </span>
        </span>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </span>
  );
};

export default CopyButton;
