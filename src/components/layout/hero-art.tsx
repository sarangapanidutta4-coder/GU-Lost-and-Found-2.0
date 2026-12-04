/** Decorative campus + lost-and-found illustration (inline SVG, no external assets). */
export function HeroArt() {
  return (
    <svg viewBox="0 0 480 400" role="img" aria-label="Illustration of a campus building with a map pin and a magnifying glass over a lost wallet" className="h-auto w-full max-w-lg drop-shadow-2xl">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f4573" />
          <stop offset="1" stopColor="#0f2744" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" stopOpacity=".55" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity=".15" />
        </linearGradient>
      </defs>
      <rect x="20" y="30" width="440" height="340" rx="32" fill="url(#sky)" stroke="#ffffff22" />
      <circle cx="390" cy="86" r="26" fill="#fde68a" opacity=".9" />
      <g fill="#ffffff" opacity=".12">
        <ellipse cx="110" cy="92" rx="46" ry="12" />
        <ellipse cx="150" cy="82" rx="34" ry="10" />
      </g>
      {/* ground */}
      <path d="M20 330h440v10a32 32 0 0 1-32 32H52a32 32 0 0 1-32-32z" fill="#0b1f38" />
      {/* main building */}
      <g>
        <rect x="120" y="170" width="240" height="160" fill="#e7eef8" />
        <polygon points="105,170 240,110 375,170" fill="#b9cfe8" />
        <rect x="222" y="132" width="36" height="30" fill="#8aaed6" />
        <rect x="145" y="195" width="30" height="46" rx="4" fill="#1a3a5f" />
        <rect x="195" y="195" width="30" height="46" rx="4" fill="#1a3a5f" />
        <rect x="255" y="195" width="30" height="46" rx="4" fill="#1a3a5f" />
        <rect x="305" y="195" width="30" height="46" rx="4" fill="#1a3a5f" />
        <rect x="218" y="262" width="44" height="68" rx="6" fill="#0891b2" />
        <g fill="#8aaed6">
          <rect x="130" y="250" width="14" height="80" />
          <rect x="336" y="250" width="14" height="80" />
        </g>
      </g>
      {/* trees */}
      <g>
        <rect x="64" y="288" width="8" height="42" fill="#5a4630" />
        <circle cx="68" cy="278" r="26" fill="#16a34a" opacity=".85" />
        <rect x="408" y="292" width="8" height="38" fill="#5a4630" />
        <circle cx="412" cy="282" r="22" fill="#15803d" opacity=".85" />
      </g>
      {/* map pin */}
      <g transform="translate(240 40)">
        <path d="M0 0c-22 0-38 16-38 36 0 26 38 56 38 56s38-30 38-56C38 16 22 0 0 0z" fill="#06b6d4" />
        <circle cx="0" cy="34" r="14" fill="#fff" />
        <path d="M-6 34l4 4 8-9" stroke="#0891b2" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* wallet + magnifier */}
      <g transform="translate(300 262) rotate(-8)">
        <rect width="92" height="62" rx="12" fill="#27578d" />
        <rect y="14" width="92" height="12" fill="#1a3a5f" />
        <circle cx="72" cy="40" r="6" fill="#fde68a" />
      </g>
      <g transform="translate(70 228)">
        <circle cx="46" cy="46" r="40" fill="url(#glass)" stroke="#fff" strokeWidth="7" />
        <line x1="76" y1="76" x2="108" y2="108" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
        <path d="M24 38a26 26 0 0 1 20-14" stroke="#fff" strokeOpacity=".7" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
