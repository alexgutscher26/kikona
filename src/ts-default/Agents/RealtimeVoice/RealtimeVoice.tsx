import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import './RealtimeVoice.css';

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
      className={`realtime-voice ${className}`.trim()}
      data-theme={theme}
      data-speaking={speaking && !stopped}
      data-idle={stopped}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Realtime voice conversation"
    >
      <div className="realtime-voice__card">
        <header className="realtime-voice__header">
          <span className="realtime-voice__avatar" aria-hidden="true">
            <span className="realtime-voice__avatar-core" />
          </span>
          <h3 className="realtime-voice__title">Realtime Voice</h3>
          <span className="realtime-voice__status" data-state={stopped ? 'idle' : speaking ? 'speaking' : 'listening'}>
            <i className="realtime-voice__status-dot" aria-hidden="true" />
            {status}
          </span>
        </header>

        <div className="realtime-voice__stage">
          <div className="realtime-voice__orb" aria-hidden="true">
            <span className="realtime-voice__ring realtime-voice__ring--one" />
            <span className="realtime-voice__ring realtime-voice__ring--two" />
            <span className="realtime-voice__glow" />
            <span className="realtime-voice__blob" />
            {showWaveform ? (
              <span className="realtime-voice__bars">
                {[0.42, 0.72, 1, 0.66, 0.48].map((height, index) => (
                  <i key={index} style={{ '--bar': height, animationDelay: `${index * 0.13}s` } as CSSProperties} />
                ))}
              </span>
            ) : null}
          </div>

          <span className="realtime-voice__speaker" title={model}>
            {speaking ? 'Agent' : 'You'}
          </span>

          <p className="realtime-voice__transcript">{currentTurn?.text}</p>
        </div>

        <footer className="realtime-voice__footer">
          <button
            type="button"
            className="realtime-voice__mic"
            data-muted={muted}
            onClick={toggleMuted}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {muted ? <MicOff /> : <MicOn />}
          </button>
          <span className="realtime-voice__timer" aria-label={`Session time ${formatTime(elapsed)}`}>
            {formatTime(elapsed)}
          </span>
        </footer>
      </div>

      <span role="status" aria-live="polite" className="realtime-voice__sr-only">
        {stopped
          ? 'Conversation finished.'
          : `${speaking ? 'Agent is speaking' : 'Listening for you'}: ${currentTurn?.text ?? ''}`}
      </span>
    </section>
  );
};

export default RealtimeVoice;
