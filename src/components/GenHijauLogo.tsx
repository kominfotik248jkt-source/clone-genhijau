interface GenHijauLogoProps {
  className?: string;
}

export function GenHijauLogo({ className = 'w-12 h-12' }: GenHijauLogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="globeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65C443" />
          <stop offset="55%" stopColor="#1F8A38" />
          <stop offset="100%" stopColor="#0E5624" />
        </linearGradient>
        <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#84D947" />
          <stop offset="100%" stopColor="#166D2E" />
        </linearGradient>
      </defs>

      {/* Outer Wrapping Leaves */}
      <path
        d="M16 58 C12 36, 28 18, 52 16 C40 24, 30 38, 28 56 C24 64, 20 68, 16 58 Z"
        fill="url(#leafGrad)"
      />
      <path
        d="M84 44 C88 66, 72 84, 48 86 C60 78, 70 64, 72 46 C76 38, 80 34, 84 44 Z"
        fill="url(#leafGrad)"
      />
      {/* Top Sprout Leaf */}
      <path
        d="M28 32 C14 26, 8 18, 8 10 C18 10, 30 16, 36 28 Z"
        fill="#69C945"
      />

      {/* Inner Earth Globe */}
      <circle cx="50" cy="50" r="27" fill="url(#globeGrad)" />
      {/* White Continents Accent */}
      <path
        d="M36 37 C42 33, 52 34, 56 39 C58 42, 52 46, 48 47 C43 48, 42 54, 46 57 C50 60, 52 67, 47 71 C41 68, 35 61, 34 52 C33 45, 34 40, 36 37 Z"
        fill="#FFFFFF"
        opacity="0.92"
      />
      <path
        d="M60 36 C67 39, 72 47, 71 55 C68 58, 63 57, 61 52 C59 47, 56 40, 60 36 Z"
        fill="#FFFFFF"
        opacity="0.9"
      />
      {/* Glossy Arc */}
      <path
        d="M30 40 A23 23 0 0 1 68 36"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
