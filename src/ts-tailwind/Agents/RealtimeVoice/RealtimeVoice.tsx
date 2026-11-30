'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

export type VoicePresetKey = 'developer' | 'designer' | 'support';
export type VoiceSpeaker = 'agent' | 'user';

export type VoiceDialogueTurn = {
  speaker: VoiceSpeaker;
  text: string;
};

export interface RealtimeVoiceProps {
  preset?: VoicePresetKey;
  dialogues?: VoiceDialogueTurn[];
  modelName?: string;
  autoPlay?: boolean;
  loop?: boolean;
  cyclePresets?: boolean;
  speed?: number;
  showWaveform?: boolean;
  enableSounds?: boolean;
  targetLoops?: number;
  pauseOnHover?: boolean;
  onSequenceComplete?: () => void;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

const PRESETS: Record<VoicePresetKey, { model: string; turns: VoiceDialogueTurn[] }> = {
  developer: {
    model: 'Atlas Voice 2',
    turns: [
      {
        speaker: 'agent',
        text: 'Your last build cut cold start to 180 milliseconds, but checkout is still the slowest route.'
      },
      { speaker: 'user', text: 'Is the new image pipeline behind that regression?' },
      {
        speaker: 'agent',
        text: 'It is. Thumbnails are re-encoded on every request — cache them at the edge and you drop another 90ms.'
      },
      { speaker: 'user', text: 'Can we keep the origin warm while that rolls out?' },
      {
        speaker: 'agent',
        text: 'Done. I pinned two warm replicas and set a thirty-second stale window.'
      }
    ]
  },
  designer: {
    model: 'Muse Voice 1.5',
    turns: [
      { speaker: 'agent', text: 'The new spacing scale is landing, but three cards still hardcode their margins.' },
      { speaker: 'user', text: 'Can you point me at the worst offenders?' },
      {
        speaker: 'agent',
        text: 'Pricing, testimonials and the footer. All three use 18px where the token says 16px.'
      },
      { speaker: 'user', text: 'Fix them and save a diff I can review.' },
      { speaker: 'agent', text: 'Pushed a branch with the token swap — every change is a single line.' }
    ]
  },
  support: {
    model: 'Relay Voice 3',
    turns: [
      { speaker: 'user', text: 'Our webhook retries stopped after the last deploy.' },
      {
        speaker: 'agent',
        text: 'I can see it: the retry worker lost its queue binding. Reattaching it now.'
      },
      { speaker: 'user', text: 'How many events did we drop?' },
      {
        speaker: 'agent',
        text: 'None. They are buffered for six hours, so everything replays in order.'
      },
      { speaker: 'agent', text: 'Replay finished — 12,480 events delivered with no duplicates.' }
    ]
  }
};

const PRESET_KEYS = Object.keys(PRESETS) as VoicePresetKey[];

const THEMES = {
  dark: {
    '--rv-surface': '#17171a',
    '--rv-stage': '#0c0c0e',
    '--rv-line': 'rgba(255, 255, 255, 0.07)',
    '--rv-ink': '#f4f4f6',
    '--rv-muted': 'rgba(244, 244, 246, 0.55)',
    '--rv-chip': '#26262a',
    '--rv-accent': '#34d399',
    '--rv-listen': '#60a5fa',
    '--rv-idle': 'rgba(244, 244, 246, 0.45)',
    '--rv-danger': '#dc2626',
    '--rv-orb-a': '#d1fae5',
    '--rv-orb-b': '#34d399',
    '--rv-orb-c': '#0ea5e9',
    '--rv-orb-d': '#062a3f',
    '--rv-shadow': '0 30px 70px -40px rgba(0, 0, 0, 0.94)'
  },
  light: {
    '--rv-surface': '#ffffff',
    '--rv-stage': '#f7f8fb',
    '--rv-line': 'rgba(23, 23, 27, 0.08)',
    '--rv-ink': '#17171b',
    '--rv-muted': 'rgba(23, 23, 27, 0.56)',
    '--rv-chip': '#eceef3',
    '--rv-accent': '#34d399',
    '--rv-listen': '#2563eb',
    '--rv-idle': 'rgba(23, 23, 27, 0.4)',
    '--rv-danger': '#dc2626',
    '--rv-orb-a': '#d1fae5',
    '--rv-orb-b': '#34d399',
    '--rv-orb-c': '#0ea5e9',
    '--rv-orb-d': '#062a3f',
    '--rv-shadow': '0 24px 60px -38px rgba(24, 24, 27, 0.35)'
  }
};

const KEYFRAMES = `@keyframes rv-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.45 } }
@keyframes rv-ripple { 0% { opacity: 0; transform: scale(0.7) } 18% { opacity: 0.55 } 100% { opacity: 0; transform: scale(1.85) } }
@keyframes rv-breathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.06) } }
@keyframes rv-morph {
  0%, 100% { border-radius: 46% 54% 52% 48% / 52% 46% 54% 48% }
  33% { border-radius: 55% 45% 46% 54% / 44% 56% 44% 56% }
  66% { border-radius: 48% 52% 58% 42% / 56% 44% 56% 44% }
}
@keyframes rv-wave { 0%, 100% { transform: scaleY(0.5) } 50% { transform: scaleY(1) } }`;

const normalizeDialogues = (list?: VoiceDialogueTurn[]): VoiceDialogueTurn[] =>
  (Array.isArray(list) ? list : []).map(turn => ({
    speaker: turn?.speaker === 'user' ? 'user' : 'agent',
    text: String(turn?.text ?? '')
  }));

const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

const MicOn = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor" />
    <path
      d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const MicOff = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="9" y="3.5" width="6" height="10" rx="3" fill="currentColor" />
    <path
      d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6M4 4l16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

let chimeContext: AudioContext | null = null;

const playChime = (frequency: number, volume = 0.04) => {
  try {
    const Ctx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!chimeContext) chimeContext = new Ctx();
    const context = chimeContext;
    if (context.state === 'suspended') context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  } catch {
    // Audio is an enhancement; ignore browsers that block it.
  }
};

const RealtimeVoice = ({
  preset = 'developer',
  dialogues,
  modelName,
  autoPlay = true,
  loop = true,
  cyclePresets = true,
  speed = 1,
  showWaveform = true,
  enableSounds = true,
  targetLoops,
  pauseOnHover = true,
  onSequenceComplete,
  theme = 'dark',
  className = '',
  style
}: RealtimeVoiceProps) => {
  const customTurns = useMemo(
    () => (Array.isArray(dialogues) && dialogues.length ? normalizeDialogues(dialogues) : null),
    [dialogues]
  );

  const [presetIndex, setPresetIndex] = useState(() => Math.max(0, PRESET_KEYS.indexOf(preset)));
  const [turnIndex, setTurnIndex] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(true);
  const [hovered, setHovered] = useState<boolean>(false);
  const [stopped, setStopped] = useState<boolean>(false);

  const audioReadyRef = useRef(false);
  const loopsRef = useRef(0);
  const turnElapsedRef = useRef(0);
  const onCompleteRef = useRef<(() => void) | undefined>(onSequenceComplete);
  onCompleteRef.current = onSequenceComplete;

  useEffect(() => {
    const index = PRESET_KEYS.indexOf(preset);
    if (index >= 0) {
      setPresetIndex(index);
      setTurnIndex(0);
      setElapsed(0);
      setStopped(false);
      loopsRef.current = 0;
    }
  }, [preset]);

  const activePreset = PRESETS[PRESET_KEYS[presetIndex]] ?? PRESETS.developer;
  const turns = customTurns ?? activePreset.turns;
  const currentTurn = turns[Math.min(turnIndex, turns.length - 1)] ?? turns[0];
  const speaking = currentTurn?.speaker === 'agent';
  const model = modelName || activePreset.model;
  const paused = !autoPlay || stopped || (pauseOnHover && hovered);

  const turnDuration = Math.max(
    1.8,
    Math.min(6.5, ((currentTurn?.text.length ?? 0) * 42) / 1000 / Math.max(0.1, speed))
  );

  useEffect(() => {
    turnElapsedRef.current = 0;
  }, [turnIndex, presetIndex]);

  useEffect(() => {
    if (paused) return undefined;

    const timer = window.setInterval(() => setElapsed(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (paused) return undefined;

    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      turnElapsedRef.current += Math.min(5, (now - last) / 1000);
      last = now;

      if (turnElapsedRef.current < turnDuration) return;
      turnElapsedRef.current = 0;

      const nextIndex = turnIndex + 1;
      if (nextIndex < turns.length) {
        setTurnIndex(nextIndex);
        if (enableSounds && audioReadyRef.current) playChime(turns[nextIndex].speaker === 'agent' ? 640 : 460);
        return;
      }

      loopsRef.current += 1;
      if (onCompleteRef.current) onCompleteRef.current();

      if (typeof targetLoops === 'number' && targetLoops > 0 && loopsRef.current >= targetLoops) {
        setStopped(true);
        return;
      }

      if (cyclePresets && !customTurns && PRESET_KEYS.length > 1) {
        setPresetIndex(index => (index + 1) % PRESET_KEYS.length);
        setTurnIndex(0);
        setElapsed(0);
        return;
      }

      if (loop) {
        setTurnIndex(0);
        return;
      }

      setStopped(true);
    }, 100);

    return () => window.clearInterval(timer);
  }, [paused, turnIndex, turns, turnDuration, enableSounds, cyclePresets, customTurns, loop, targetLoops]);

  const toggleMuted = () => {
    audioReadyRef.current = true;
    const next = !muted;
    if (enableSounds) playChime(next ? 320 : 520, 0.03);
    setMuted(next);
  };

  const status = stopped ? 'Idle' : speaking ? 'Speaking' : 'Listening';

  return (
    <section
      className={`relative flex w-full justify-center text-left text-[var(--rv-ink)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style }}
      data-speaking={speaking && !stopped}
      data-idle={stopped}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Realtime voice conversation"
    >
      <style>{KEYFRAMES}</style>

      <div className="flex w-full max-w-[448px] flex-col gap-1 rounded-[20px] border border-[var(--rv-line)] bg-[var(--rv-surface)] p-[5px] shadow-[var(--rv-shadow)]">
        <header className="flex min-w-0 items-center gap-2 px-[9px] py-[7px]">
          <span
            className="relative grid size-6 flex-none place-items-center overflow-hidden rounded-full bg-[conic-gradient(from_140deg,#34d399,#22d3ee,#a7f3d0,#34d399)] after:absolute after:inset-[2px] after:rounded-full after:bg-[radial-gradient(circle_at_34%_30%,#a7f3d0,#0b3b2e_70%)]"
            aria-hidden="true"
          >
            <span className="relative z-[1] size-1.5 rounded-full bg-[#d1fae5] shadow-[0_0_6px_rgba(209,250,229,0.9)]" />
          </span>
          <h3 className="m-0 min-w-0 truncate text-[13px] font-semibold leading-[1.25] tracking-[-0.01em] text-[var(--rv-ink)]">
            Realtime Voice
          </h3>
          <span
            className="ml-auto inline-flex flex-none items-center gap-1.5 rounded-full bg-[var(--rv-chip)] px-[9px] py-1 text-[10.5px] font-medium tracking-[0.005em] text-[color:color-mix(in_srgb,var(--rv-ink)_88%,transparent)]"
            data-state={stopped ? 'idle' : speaking ? 'speaking' : 'listening'}
          >
            <i
              className={`block size-1.5 flex-none rounded-full ${
                stopped
                  ? 'bg-[var(--rv-idle)]'
                  : speaking
                    ? 'bg-[var(--rv-accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--rv-accent)_16%,transparent)] [animation:rv-pulse_1.8s_ease-in-out_infinite]'
                    : 'bg-[var(--rv-listen)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--rv-listen)_16%,transparent)] [animation:rv-pulse_1.8s_ease-in-out_infinite]'
              }`}
            />
            {status}
          </span>
        </header>

        <div className="flex min-h-[320px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-[14px] border border-[var(--rv-line)] bg-[var(--rv-stage)] px-4 pb-4 pt-[18px]">
          <div className="relative flex size-[180px] items-center justify-center" aria-hidden="true">
            {[0, 1].map(index => (
              <span
                key={`ring-${index}`}
                className={`absolute size-[92px] rounded-full border border-[color:color-mix(in_srgb,var(--rv-orb-b)_45%,transparent)] opacity-0 ${
                  speaking
                    ? '[animation:rv-ripple_3.4s_cubic-bezier(0.22,1,0.36,1)_infinite]'
                    : 'border-[color:color-mix(in_srgb,var(--rv-orb-b)_22%,transparent)] [animation:rv-ripple_6.5s_cubic-bezier(0.22,1,0.36,1)_infinite]'
                }`}
                style={{ animationDelay: index === 0 ? '0s' : '1.7s' }}
              />
            ))}
            <span className="absolute size-[132px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--rv-orb-b)_55%,transparent),transparent_68%)] blur-[18px] [animation:rv-breathe_4s_ease-in-out_infinite]" />
            <span
              className={`relative size-[100px] bg-[radial-gradient(circle_at_32%_28%,var(--rv-orb-a),var(--rv-orb-b)_38%,var(--rv-orb-c)_74%,var(--rv-orb-d))] shadow-[inset_0_-8px_18px_rgba(3,20,30,0.55),inset_0_6px_14px_rgba(255,255,255,0.18),0_12px_40px_-14px_color-mix(in_srgb,var(--rv-orb-b)_65%,transparent)] ${
                speaking
                  ? '[animation:rv-morph_7.5s_ease-in-out_infinite,rv-breathe_3.4s_ease-in-out_infinite]'
                  : '[animation:rv-morph_11s_ease-in-out_infinite,rv-breathe_5.2s_ease-in-out_infinite]'
              } ${stopped ? 'saturate-50' : ''}`}
            />
            {showWaveform ? (
              <span className="absolute bottom-0.5 left-1/2 flex h-[22px] -translate-x-1/2 items-end gap-1">
                {[0.42, 0.72, 1, 0.66, 0.48].map((height, index) => (
                  <i
                    key={`bar-${index}`}
                    className={`block w-1 rounded-[2px] bg-[linear-gradient(180deg,var(--rv-orb-b),var(--rv-orb-c))] ${
                      speaking
                        ? 'origin-bottom [animation:rv-wave_1.1s_ease-in-out_infinite]'
                        : 'origin-bottom scale-y-45 opacity-50'
                    }`}
                    style={{ height: `${height * 22}px`, animationDelay: `${index * 0.13}s` }}
                  />
                ))}
              </span>
            ) : null}
          </div>

          <span
            className="mt-2.5 rounded-md bg-[var(--rv-chip)] px-[7px] py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--rv-muted)]"
            title={model}
          >
            {speaking ? 'Agent' : 'You'}
          </span>

          <p className="m-0 mt-1.5 flex min-h-[58px] max-w-[330px] items-center justify-center text-center text-[13px] font-medium leading-[1.5] tracking-[-0.005em] text-[var(--rv-ink)]">
            {currentTurn?.text}
          </p>
        </div>

        <footer className="flex items-center justify-between gap-2.5 px-[9px] py-[7px]">
          <button
            type="button"
            onClick={toggleMuted}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            data-muted={muted}
            className={`grid size-8 cursor-pointer place-items-center rounded-full border-0 p-0 transition-transform duration-150 hover:scale-[1.04] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa2ff] ${
              muted
                ? 'bg-[var(--rv-danger)] text-white'
                : 'bg-[var(--rv-chip)] text-[color:color-mix(in_srgb,var(--rv-ink)_82%,transparent)]'
            }`}
          >
            <span className="block size-[17px]">{muted ? <MicOff /> : <MicOn />}</span>
          </button>
          <span
            className="rounded-lg bg-[var(--rv-chip)] px-2 py-1 text-[11px] font-medium tabular-nums tracking-[0.02em] text-[color:color-mix(in_srgb,var(--rv-ink)_84%,transparent)]"
            aria-label={`Session time ${formatTime(elapsed)}`}
          >
            {formatTime(elapsed)}
          </span>
        </footer>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip-path:inset(50%)]"
      >
        {stopped
          ? 'Conversation finished.'
          : `${speaking ? 'Agent is speaking' : 'Listening for you'}: ${currentTurn?.text ?? ''}`}
      </span>
    </section>
  );
};

export default RealtimeVoice;
