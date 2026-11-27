import './LandingLoader.css';

const LandingLoader = ({ hiding }) => (
  <div
    className={`ln-loader${hiding ? ' ln-loader--hide' : ''}`}
    role="status"
    aria-label="Loading Kinora"
    aria-hidden={hiding || undefined}
  >
    <svg
      className="ln-loader-logo"
      width="40"
      height="40"
      viewBox="0 0 25 23"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 2h3.8v8.4L18.2 2h4.8l-8.6 9.6L23 21h-5l-5.5-6.4-2.7.9V21H6z" fill="white" />
    </svg>
  </div>
);

export default LandingLoader;
