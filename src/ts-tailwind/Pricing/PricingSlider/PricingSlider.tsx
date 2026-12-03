'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

const THEMES = ['auto', 'dark', 'light'];

export interface PricingSliderChange {
  units: number;
  total: number;
}

export interface PricingSliderProps {
  plan?: string;
  basePrice?: number;
  perUnit?: number;
  maxUnits?: number;
  defaultUnits?: number;
  unitLabel?: string;
  currency?: string;
  accent?: string;
  theme?: 'auto' | 'dark' | 'light';
  onChange?: (change: PricingSliderChange) => void;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.pricing-slider{--psl-accent:#8b5cf6;--psl-surface:#14161c;--psl-track:#262a34;--psl-text:#f4f5f8;--psl-muted:#969ba9;--psl-line:rgba(255,255,255,.09);--psl-shadow:0 30px 60px -34px rgba(0,0,0,.85);--psl-progress:40%}
.pricing-slider[data-theme='light']{--psl-surface:#fff;--psl-track:#e4e6ee;--psl-text:#15171c;--psl-muted:#5f6474;--psl-line:rgba(21,23,28,.1);--psl-shadow:0 26px 52px -34px rgba(21,23,28,.35)}
.pricing-slider__surface{animation:pricing-slider-rise 520ms cubic-bezier(.22,1,.36,1) both}
.pricing-slider__amount{font-variant-numeric:tabular-nums;animation:pricing-slider-tick 220ms ease both}
.pricing-slider__input{appearance:none;background:linear-gradient(90deg,var(--psl-accent) 0%,var(--psl-accent) var(--psl-progress),var(--psl-track) var(--psl-progress),var(--psl-track) 100%)}
.pricing-slider__input::-webkit-slider-thumb{appearance:none;width:20px;height:20px;border:3px solid var(--psl-accent);border-radius:50%;background:var(--psl-surface);box-shadow:0 4px 12px color-mix(in srgb,var(--psl-accent) 45%,transparent);transition:transform 140ms ease}
.pricing-slider__input::-moz-range-thumb{width:16px;height:16px;border:3px solid var(--psl-accent);border-radius:50%;background:var(--psl-surface);box-shadow:0 4px 12px color-mix(in srgb,var(--psl-accent) 45%,transparent)}
.pricing-slider__input:hover::-webkit-slider-thumb{transform:scale(1.12)}
.pricing-slider__input:active::-webkit-slider-thumb{transform:scale(.96)}
.pricing-slider__input:focus-visible{outline:2px solid var(--psl-accent);outline-offset:5px}
@keyframes pricing-slider-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes pricing-slider-tick{from{opacity:.35;transform:translateY(14%)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
  .pricing-slider__surface,.pricing-slider__amount{animation:none !important}
  .pricing-slider__input::-webkit-slider-thumb{transition:none !important}
}
`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const useDocumentTheme = (): 'dark' | 'light' => {
  const [mode, setMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const read = () => {
      const value = document.documentElement.dataset.theme;
      setMode(value === 'light' ? 'light' : 'dark');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  return mode;
};

const PricingSlider = ({
  plan = 'Team',
  basePrice = 29,
  perUnit = 6,
  maxUnits = 50,
  defaultUnits = 10,
  unitLabel = 'seat',
  currency = '$',
  accent = '#8b5cf6',
  theme = 'auto',
  onChange,
  className = '',
  style = {}
}: PricingSliderProps) => {
  const documentTheme = useDocumentTheme();
  const labelId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const limit = Math.max(2, Math.round(maxUnits));
  const [units, setUnits] = useState(clamp(Math.round(defaultUnits), 1, limit));
  const total = basePrice + perUnit * units;
  const progress = ((units - 1) / (limit - 1)) * 100;
  const plural = `${unitLabel}${units === 1 ? '' : 's'}`;

  const update = (value: string) => {
    const next = clamp(Math.round(Number(value)), 1, limit);
    setUnits(next);
    onChange?.({ units: next, total: basePrice + perUnit * next });
  };

  return (
    <section
      className={`pricing-slider w-[min(100%,420px)] font-[inherit] text-[var(--psl-text)] ${className}`.trim()}
      data-theme={resolved}
      style={{ '--psl-accent': accent, '--psl-progress': `${progress}%`, ...style } as CSSProperties}
      aria-labelledby={labelId}
    >
      <div
        className="pricing-slider__surface flex flex-col gap-3.5 rounded-[22px] border border-[var(--psl-line)] bg-[var(--psl-surface)] px-[26px] pb-[22px] pt-[26px] shadow-[var(--psl-shadow)]"
        style={{
          backgroundImage:
            'radial-gradient(120% 70% at 50% -18%, color-mix(in srgb, var(--psl-accent) 14%, transparent), transparent 65%)'
        }}
      >
        <header className="flex items-center justify-between gap-2.5">
          <h3 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--psl-muted)]" id={labelId}>
            {plan}
          </h3>
          <span className="text-[11.5px] text-[var(--psl-muted)]">Pay for what you use</span>
        </header>

        <p className="m-0 flex items-baseline gap-1.5 overflow-hidden">
          <span className="mt-[9px] self-start text-[22px] font-semibold text-[var(--psl-muted)]">{currency}</span>
          <span
            className="pricing-slider__amount inline-block text-[52px] font-bold leading-none tracking-[-0.045em] text-[var(--psl-text)]"
            key={total}
          >
            {total}
          </span>
          <span className="text-[13.5px] text-[var(--psl-muted)]">/ month</span>
        </p>

        <div className="-mt-0.5 flex items-center justify-between text-[12.5px]">
          <span className="font-semibold text-[color-mix(in_srgb,var(--psl-accent)_78%,var(--psl-text))]">
            {units} {plural}
          </span>
          <span className="text-[var(--psl-muted)]">
            {currency}
            {perUnit} per {unitLabel}
          </span>
        </div>

        <input
          className="pricing-slider__input mt-1.5 h-1.5 w-full cursor-pointer rounded-full"
          type="range"
          min={1}
          max={limit}
          step={1}
          value={units}
          onChange={event => update(event.target.value)}
          aria-label={`Number of ${unitLabel}s`}
          aria-valuetext={`${units} ${plural}, ${currency}${total} per month`}
        />

        <div
          className="-mt-1.5 flex justify-between text-[11px] tabular-nums text-[var(--psl-muted)]"
          aria-hidden="true"
        >
          <span>1</span>
          <span>{limit}</span>
        </div>

        <p className="mt-0.5 border-t border-[var(--psl-line)] pt-3.5 text-xs leading-[1.5] text-[var(--psl-muted)]">
          Includes a {currency}
          {basePrice} workspace fee, then {currency}
          {perUnit} for every {unitLabel}.
        </p>
      </div>
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingSlider;
