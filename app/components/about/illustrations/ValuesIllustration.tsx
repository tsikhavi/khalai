// components/about/illustrations/ValuesIllustration.tsx
export function ValuesIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Ground line */}
      <line x1="40" y1="340" x2="360" y2="340" className="opacity-40" />
      {/* Four pillars */}
      <rect x="70" y="140" width="60" height="200" rx="3" />
      <rect x="145" y="100" width="60" height="240" rx="3" />
      <rect x="220" y="160" width="60" height="180" rx="3" />
      <rect x="295" y="120" width="60" height="220" rx="3" />
      {/* Capitals */}
      <line x1="65" y1="140" x2="135" y2="140" />
      <line x1="140" y1="100" x2="210" y2="100" />
      <line x1="215" y1="160" x2="285" y2="160" />
      <line x1="290" y1="120" x2="360" y2="120" />
      {/* Shadows under pillars */}
      <line x1="70" y1="340" x2="130" y2="340" className="opacity-30" />
      <line x1="145" y1="340" x2="205" y2="340" className="opacity-30" />
      <line x1="220" y1="340" x2="280" y2="340" className="opacity-30" />
      <line x1="295" y1="340" x2="355" y2="340" className="opacity-30" />
    </svg>
  );
}