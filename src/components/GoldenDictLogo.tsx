export interface GoldenDictLogoProps {
  readonly className?: string;
}

export function GoldenDictLogo({ className = 'w-8 h-8' }: GoldenDictLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="gdBrandCover"
          x1="8"
          y1="8"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient
          id="gdBrandPageL"
          x1="12"
          y1="14"
          x2="32"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient
          id="gdBrandPageR"
          x1="32"
          y1="14"
          x2="52"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
      <rect x="4" y="10" width="56" height="44" rx="8" fill="url(#gdBrandCover)" />
      <path d="M10 15C18 13 26 15 32 19V50C26 46 18 44 10 46V15Z" fill="url(#gdBrandPageL)" />
      <path d="M54 15C46 13 38 15 32 19V50C38 46 46 44 54 46V15Z" fill="url(#gdBrandPageR)" />
      <path d="M32 19V50" stroke="#d97706" strokeWidth="2" />
      <path
        d="M15 24H26M15 30H25M15 36H23"
        stroke="#b45309"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M38 24H49M38 30H48M38 36H45"
        stroke="#d97706"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="32" cy="52" r="4" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
    </svg>
  );
}
