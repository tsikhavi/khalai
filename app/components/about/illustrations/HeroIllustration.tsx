// components/about/illustrations/HeroIllustration.tsx
export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Desk edge */}
      <rect x="40" y="40" width="320" height="320" rx="6" className="opacity-30" />
      {/* Laptop */}
      <rect x="90" y="120" width="140" height="90" rx="4" />
      <line x1="90" y1="210" x2="230" y2="210" className="opacity-60" />
      <rect x="105" y="132" width="60" height="6" className="opacity-40" />
      <rect x="105" y="146" width="100" height="4" className="opacity-40" />
      <rect x="105" y="156" width="90" height="4" className="opacity-40" />
      <rect x="105" y="166" width="110" height="4" className="opacity-40" />
      <rect x="105" y="176" width="70" height="4" className="opacity-40" />
      {/* Notebook */}
      <rect x="255" y="90" width="80" height="110" rx="3" className="opacity-70" />
      <line x1="265" y1="105" x2="325" y2="105" className="opacity-40" />
      <line x1="265" y1="118" x2="315" y2="118" className="opacity-40" />
      <line x1="265" y1="131" x2="322" y2="131" className="opacity-40" />
      <line x1="265" y1="144" x2="310" y2="144" className="opacity-40" />
      {/* Pencil */}
      <line x1="260" y1="215" x2="335" y2="230" className="opacity-50" />
      <line x1="335" y1="230" x2="338" y2="227" />
      {/* Coffee cup */}
      <circle cx="120" cy="270" r="22" />
      <circle cx="120" cy="270" r="14" className="opacity-40" />
      <path d="M142 270 Q152 270 152 262" className="opacity-60" />
      {/* Steam */}
      <path d="M112 240 Q114 232 112 224" className="opacity-40" />
      <path d="M120 240 Q122 232 120 224" className="opacity-40" />
      <path d="M128 240 Q130 232 128 224" className="opacity-40" />
    </svg>
  );
}