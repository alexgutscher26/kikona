'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import qrcode from 'qrcode-generator';

import './ShareSheet.css';

type Variant = 'default' | 'message' | 'compact';
type Theme = 'auto' | 'dark' | 'light';
type ChannelKey = 'copy' | 'whatsapp' | 'telegram' | 'x' | 'instagram' | 'more';
type ActionKey = ChannelKey | 'mail' | 'sms';
type View = 'share' | 'more' | 'qr' | 'copied';
type IconName =
  | 'share'
  | 'link'
  | 'close'
  | 'more'
  | 'check'
  | 'mail'
  | 'message'
  | 'download'
  | 'browser'
  | 'qr'
  | 'back'
  | 'arrow'
  | 'whatsapp'
  | 'telegram'
  | 'x'
  | 'instagram';

export interface ShareSheetProps {
  url?: string;
  title?: string;
  triggerLabel?: string;
  variant?: Variant;
  theme?: Theme;
  initialOpen?: boolean;
  onShare?: (event: { channel: string; url: string; message: string }) => void;
  className?: string;
  style?: CSSProperties;
}

const CHANNELS: { key: ChannelKey; label: string }[] = [
  { key: 'copy', label: 'Copy Link' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'telegram', label: 'Telegram' },
  { key: 'x', label: 'X' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'more', label: 'More' }
];

const VARIANTS: Variant[] = ['default', 'message', 'compact'];
const THEMES: Theme[] = ['auto', 'dark', 'light'];
const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href]';

const sampleUrl = 'https://kinora.dev/components/share-sheet';

const safeUrl = (value: string): string => {
  try {
    const parsed = new URL(value);
    return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
};

let bodyLocks = 0;
let previousOverflow = '';

const lockScroll = (): (() => void) => {
  if (bodyLocks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  bodyLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    bodyLocks -= 1;
    if (bodyLocks === 0) document.body.style.overflow = previousOverflow;
  };
};

const useDocumentTheme = (): 'dark' | 'light' => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const read = () => {
      const value = document.documentElement.getAttribute('data-theme');
      setTheme(value === 'light' ? 'light' : 'dark');
    };

    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  return theme;
};

const buildQrSvg = (value: string): string => {
  try {
    const code = qrcode(0, 'M');
    code.addData(value);
    code.make();

    const count = code.getModuleCount();
    const margin = 4;
    const size = count + margin * 2;
    let cells = '';

    for (let row = 0; row < count; row += 1) {
      for (let column = 0; column < count; column += 1) {
        if (code.isDark(row, column)) {
          cells += `<rect x="${column + margin}" y="${row + margin}" width="1" height="1"/>`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#ffffff"/><g fill="#111116">${cells}</g></svg>`;
  } catch {
    return '';
  }
};

const ICONS: Record<IconName, ReactNode> = {
  share: (
    <>
      <path d="M12 16V3m0 0L8 7m4-4 4 4" />
      <path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </>
  ),
  link: (
    <>
      <path d="m10 13 4-4" />
      <path d="M8.5 16.3 6.6 18A3.2 3.2 0 0 1 2 13.4l4.4-4.5A3.2 3.2 0 0 1 11 9" />
      <path d="M15.5 7.7 17.4 6A3.2 3.2 0 0 1 22 10.6l-4.4 4.5A3.2 3.2 0 0 1 13 15" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1.1" fill="currentColor" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" />
      <circle cx="19" cy="12" r="1.1" fill="currentColor" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7.5 8.5 6 8.5-6" />
    </>
  ),
  message: <path d="M20 11.4A8 8 0 0 1 7.2 17.8L3 19l1.3-4.2A8 8 0 1 1 20 11.4Z" />,
  download: (
    <>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
      <path d="M4 17v3h16v-3" />
    </>
  ),
  browser: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15 9-2 4-4 2 2-4 4-2Z" />
    </>
  ),
  qr: (
    <>
      <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2m3 0h2m-7 3h4m3 0v4m-7 0h4" />
      <path d="M5.5 5.5h2M16.5 5.5h2M5.5 16.5h2" />
    </>
  ),
  back: <path d="m14 5-7 7 7 7" />,
  arrow: <path d="m9 5 7 7-7 7" />,
  whatsapp: (
    <>
      <path d="M7.4 24.5 4 28l1.2-5A12.1 12.1 0 1 1 10 27a12 12 0 0 1-2.6-2.5Z" />
      <path
        d="M12.1 10.5c-.7-1.4-1.6-.7-2 .1-1.2 2.2 1.5 5.6 3.4 7.4 2.3 2.2 5.8 4.5 7.5 2.7 1 .1 1.6-1.2 1.5-2.3l-2.8-1.3c-.7-.3-1.2 1.2-2 1-2.1-.6-4.2-2.6-4.6-3.5-.5-.9.9-1.3.7-2l-1.7-2.1Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  telegram: (
    <>
      <path
        d="M27.6 6.2 4.9 15.1c-1.1.5-1 1.1-.1 1.4l5.8 1.8 2.2 6.7c.3.8.6 1 1.1.4l3.4-3.4 5.6 4c1 .6 1.8.3 2-1l3.7-17c.3-1.4-.2-2-1-1.8Z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M11.7 17.8 24.6 9c.5-.3 1-.2.5.3L14.5 19.5l-.5 3.2-2.3-4.9Z"
        fill="#ffffff"
        stroke="none"
        opacity=".55"
      />
    </>
  ),
  x: <path d="M5.5 5.5h4.7l16.3 21h-4.8L5.5 5.5ZM26 5.5 6 26.5" />,
  instagram: (
    <>
      <rect x="5" y="5" width="22" height="22" rx="7" />
      <circle cx="16" cy="16" r="5.1" />
      <circle cx="23" cy="9.2" r="1.4" fill="currentColor" stroke="none" />
    </>
  )
};

const BRANDS: Partial<Record<IconName, number>> = {
  whatsapp: 32,
  telegram: 32,
  x: 30,
  instagram: 32
};

const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICONS[name]}
  </svg>
);

const BrandIcon = ({ name }: { name: IconName }) => (
  <svg
    width={BRANDS[name] ?? 32}
    height={BRANDS[name] ?? 32}
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICONS[name]}
  </svg>
);

const ShareSheet = ({
  url = sampleUrl,
  title = 'Share this page',
  triggerLabel = 'Share',
  variant = 'default',
  theme = 'auto',
  initialOpen = false,
  onShare,
  className = '',
  style = {}
}: ShareSheetProps) => {
  const [open, setOpen] = useState(initialOpen);
  const [view, setView] = useState<View>('share');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const documentTheme = useDocumentTheme();

  const link = useMemo(() => safeUrl(url), [url]);
  const canShare = Boolean(link);
  const safeVariant: Variant = VARIANTS.includes(variant) ? variant : 'default';
  const safeTheme: Theme = THEMES.includes(theme) ? theme : 'auto';
  const resolvedTheme = safeTheme === 'auto' ? documentTheme : safeTheme;
  const isCompact = safeVariant === 'compact';
  const isMessage = safeVariant === 'message';
  const qrSvg = useMemo(() => (link ? buildQrSvg(link) : ''), [link]);
  const note = feedback || (!canShare ? 'Add a valid http or https link to share.' : '');
  const trimmedMessage = message.trim();

  const notify = useCallback(
    (channel: string) => {
      onShare?.({ channel, url: link, message: trimmedMessage });
    },
    [onShare, link, trimmedMessage]
  );

  const close = useCallback(() => {
    setOpen(false);
    setView('share');
    setFeedback('');
    window.setTimeout(() => triggerRef.current?.focus(), 40);
  }, []);

  const reset = () => {
    setView('share');
    setFeedback('');
  };

  useEffect(() => {
    if (!open) return undefined;

    const releaseScroll = lockScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const nodes = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];

      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      releaseScroll();
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open || !dialogRef.current) return;
    if (dialogRef.current.contains(document.activeElement)) return;
    dialogRef.current.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }, [open, view]);

  const copyLink = async (): Promise<boolean> => {
    if (!canShare) return false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        const field = document.createElement('textarea');
        field.value = link;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('copy failed');
      }

      notify('copy');
      setFeedback('');
      setView('copied');
      return true;
    } catch {
      setFeedback('Could not copy. Check your browser clipboard permission.');
      setView('share');
      return false;
    }
  };

  const openWindow = (target: string, blockedMessage: string): boolean => {
    const win = window.open(target, '_blank', 'noopener,noreferrer');
    if (!win) {
      setFeedback(blockedMessage);
      return false;
    }
    return true;
  };

  const launch = async (channel: ActionKey): Promise<void> => {
    if (!canShare) return;

    const shareText = trimmedMessage || title;
    const encode = (value: string) => encodeURIComponent(value);

    if (channel === 'instagram') {
      if (navigator.share) {
        try {
          await navigator.share({ title, text: trimmedMessage || undefined, url: link });
          notify('instagram');
        } catch {
          setFeedback('Share cancelled or unavailable.');
        }
      } else {
        const copied = await copyLink();
        if (copied) {
          setView('share');
          setFeedback('Link copied. Paste it into Instagram.');
        }
      }
      return;
    }

    if (channel === 'mail') {
      window.location.href = `mailto:?subject=${encode(title)}&body=${encode(
        trimmedMessage ? `${trimmedMessage}\n\n${link}` : link
      )}`;
      notify('mail');
      return;
    }

    if (channel === 'sms') {
      window.location.href = `sms:?body=${encode(trimmedMessage ? `${trimmedMessage} ${link}` : link)}`;
      notify('sms');
      return;
    }

    const targets: Partial<Record<ActionKey, string>> = {
      whatsapp: `https://api.whatsapp.com/send?text=${encode(`${shareText} ${link}`)}`,
      telegram: `https://t.me/share/url?url=${encode(link)}&text=${encode(shareText)}`,
      x: `https://twitter.com/intent/tweet?url=${encode(link)}&text=${encode(shareText)}`
    };

    const target = targets[channel];
    if (!target) return;
    if (openWindow(target, 'Pop-up blocked. Allow pop-ups to share.')) notify(channel);
  };

  const downloadQr = () => {
    if (!qrSvg) return;

    const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = 'share-qr.svg';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    notify('qr-download');
  };

  const perform = (key: ChannelKey) => {
    setFeedback('');
    if (key === 'copy') {
      copyLink();
      return;
    }
    if (key === 'more') {
      setView('more');
      return;
    }
    launch(key);
  };

  const heading = view === 'more' ? 'More options' : view === 'qr' ? 'Share via QR' : 'Share';
  const subtitle =
    view === 'more'
      ? 'Other ways to send this link'
      : view === 'qr'
        ? 'Scan the code to open the link'
        : isMessage
          ? 'Add a message, then pick a place'
          : 'Choose where to share';

  const destinations = (
    <div className="share-sheet__grid">
      {CHANNELS.map(channel => (
        <button
          key={channel.key}
          type="button"
          className="share-sheet__dest"
          onClick={() => perform(channel.key)}
          disabled={!canShare && channel.key !== 'more'}
          aria-label={channel.label}
        >
          <span className={`share-sheet__icon share-sheet__icon--${channel.key}`}>
            {BRANDS[channel.key] ? (
              <BrandIcon name={channel.key as IconName} />
            ) : (
              <Icon name={channel.key === 'copy' ? 'link' : channel.key} size={20} />
            )}
          </span>
          {!isCompact && <span className="share-sheet__label">{channel.label}</span>}
        </button>
      ))}
    </div>
  );

  return (
    <div className={`share-sheet ${className}`.trim()} data-theme={resolvedTheme} style={style}>
      <button ref={triggerRef} type="button" className="share-sheet__trigger" onClick={() => setOpen(true)}>
        <Icon name="share" size={18} />
        {triggerLabel}
      </button>

      {open && (
        <div className="share-sheet__overlay">
          <div
            className="share-sheet__backdrop"
            onPointerDown={event => {
              if (event.target === event.currentTarget) close();
            }}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`share-sheet__dialog${isCompact && view === 'share' ? ' share-sheet__dialog--compact' : ''}`}
          >
            {isCompact && view === 'share' ? (
              <>
                <h2 id={titleId} className="share-sheet__sr">
                  Share
                </h2>
                <div className="share-sheet__compact-row">{destinations}</div>
              </>
            ) : (
              <>
                <span className="share-sheet__handle" aria-hidden="true" />

                {view === 'copied' ? (
                  <div className="share-sheet__success">
                    <span className="share-sheet__check">
                      <Icon name="check" size={24} />
                    </span>
                    <h2 id={titleId}>Link copied</h2>
                    <p>Paste it anywhere you like</p>
                    <button type="button" className="share-sheet__wide" onClick={close}>
                      Done
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="share-sheet__heading">
                      <div className="share-sheet__heading-copy">
                        {view !== 'share' && (
                          <button
                            type="button"
                            className="share-sheet__back"
                            onClick={reset}
                            aria-label="Back to sharing"
                          >
                            <Icon name="back" size={17} />
                          </button>
                        )}
                        <h2 id={titleId}>{heading}</h2>
                        <p>{subtitle}</p>
                      </div>
                      <button
                        type="button"
                        className="share-sheet__close"
                        onClick={close}
                        aria-label="Close share sheet"
                      >
                        <Icon name="close" size={16} />
                      </button>
                    </div>

                    {view === 'share' && (
                      <>
                        {isMessage && (
                          <label className="share-sheet__message">
                            <input
                              value={message}
                              maxLength={160}
                              placeholder="Type a message..."
                              onChange={event => setMessage(event.target.value)}
                              aria-label="Optional message"
                            />
                            <span>
                              {message.length}/{160}
                            </span>
                          </label>
                        )}
                        {destinations}
                      </>
                    )}

                    {view === 'more' && (
                      <div className="share-sheet__list">
                        <button type="button" onClick={() => launch('mail')} disabled={!canShare}>
                          <Icon name="mail" size={18} />
                          <span>Email</span>
                          <Icon name="arrow" size={15} />
                        </button>
                        <button type="button" onClick={() => launch('sms')} disabled={!canShare}>
                          <Icon name="message" size={18} />
                          <span>Messages</span>
                          <Icon name="arrow" size={15} />
                        </button>
                        <button type="button" onClick={() => setView('qr')} disabled={!canShare}>
                          <Icon name="qr" size={18} />
                          <span>Share via QR</span>
                          <Icon name="arrow" size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!canShare) return;
                            if (openWindow(link, 'Pop-up blocked. Allow pop-ups to open the link.')) notify('browser');
                          }}
                          disabled={!canShare}
                        >
                          <Icon name="browser" size={18} />
                          <span>Open in Browser</span>
                          <Icon name="arrow" size={15} />
                        </button>
                      </div>
                    )}

                    {view === 'qr' && (
                      <div className="share-sheet__qr">
                        {qrSvg ? (
                          <img
                            alt="QR code that opens the shared link"
                            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`}
                            width="168"
                            height="168"
                          />
                        ) : (
                          <p className="share-sheet__qr-error" role="alert">
                            This link is too long for a QR code.
                          </p>
                        )}
                        <button
                          type="button"
                          className="share-sheet__wide share-sheet__wide--small"
                          onClick={downloadQr}
                          disabled={!qrSvg}
                        >
                          <Icon name="download" size={16} />
                          Download QR
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            {note && (
              <p className="share-sheet__note" role="status">
                {note}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareSheet;
