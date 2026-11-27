'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import './CopyButton.css';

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

  return (
    <span className={`copy-button${className ? ` ${className}` : ''}`} data-dark={dark ? '' : undefined}>
      <button
        type="button"
        className={`copy-button__button${buttonClassName ? ` ${buttonClassName}` : ''}`}
        data-size={size}
        data-copied={copied ? '' : undefined}
        disabled={disabled}
        aria-label={copied ? copiedLabel : label}
        onClick={copy}
      >
        {copied && !reduce ? (
          <motion.span
            key={burst}
            className="copy-button__ring"
            initial={{ opacity: 0.55, scale: 0.86 }}
            animate={{ opacity: 0, scale: 1.36 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            aria-hidden="true"
          />
        ) : null}

        <span className="copy-button__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <g className="copy-button__copy-icon">
              <rect x="8.5" y="8.5" width="11" height="11" rx="2.4" />
              <path d="M15.5 8.5V6.4A2.4 2.4 0 0 0 13.1 4H6.4A2.4 2.4 0 0 0 4 6.4v6.7a2.4 2.4 0 0 0 2.4 2.4h2.1" />
            </g>
            <path
              className="copy-button__check"
              d="M5.2 12.7 9.2 16.7 18.9 7.1"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
            />
          </svg>
        </span>

        <span className={`copy-button__label${labelClassName ? ` ${labelClassName}` : ''}`}>
          <span className="copy-button__text" data-show={copied ? undefined : ''} aria-hidden={copied}>
            {label}
          </span>
          <span className="copy-button__text" data-show={copied ? '' : undefined} aria-hidden={!copied}>
            {copiedLabel}
          </span>
        </span>
      </button>

      <span className="copy-button__status" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </span>
  );
};

export default CopyButton;
