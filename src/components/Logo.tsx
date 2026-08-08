export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Asien 2027 logo"
    >
      <defs>
        <linearGradient id="logo-bg" x1="0.05" y1="0" x2="0.95" y2="1">
          <stop offset="0" stopColor="#ff8f63" />
          <stop offset="0.62" stopColor="#f4623a" />
          <stop offset="1" stopColor="#12968b" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="24" fill="url(#logo-bg)" />
      <path
        d="M 27 68 A 30 30 0 0 1 62 30"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.6"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 11"
      />
      <circle cx="27" cy="68" r="3.4" fill="#ffe1bb" />
      <circle cx="46" cy="38" r="3.4" fill="#fff5e9" />
      <g transform="translate(52,48) rotate(-36) translate(-50,-50)">
        <path d="M 87 50 L 24 24 L 50 50 Z" fill="#ffffff" />
        <path d="M 87 50 L 50 50 L 24 76 Z" fill="#ffffff" fillOpacity="0.7" />
      </g>
    </svg>
  );
}
