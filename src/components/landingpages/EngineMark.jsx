const MARKS = {
  chat: <path d="M12 3v18M4.6 7.5l14.8 9M19.4 7.5l-14.8 9" />,
  claude: <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.8 2.8M15.2 15.2 18 18M18 6l-2.8 2.8M8.8 15.2 6 18" />,
  gemini: (
    <path d="M12 2.5c.7 5.1 4.4 8.8 9.5 9.5-5.1.7-8.8 4.4-9.5 9.5-.7-5.1-4.4-8.8-9.5-9.5 5.1-.7 8.8-4.4 9.5-9.5Z" />
  ),
  perplexity: <path d="M12 2.5v19M3.5 7l8.5 4.7L20.5 7M3.5 17l8.5-4.7 8.5 4.7M3.5 7v10M20.5 7v10" />,
  google: (
    <>
      <path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9" />
      <path d="M20.2 12h-6.4" />
    </>
  ),
  copilot: (
    <>
      <rect x="3" y="5" width="12" height="12" rx="4" />
      <rect x="9" y="9" width="12" height="12" rx="4" />
    </>
  )
};

const EngineMark = ({ kind = 'gemini', size = 14, className }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    {MARKS[kind] ?? MARKS.gemini}
  </svg>
);

export default EngineMark;
