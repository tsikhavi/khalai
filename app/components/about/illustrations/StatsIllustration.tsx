// components/about/illustrations/StatsIllustration.tsx
export function StatsIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Axes */}
      <line x1="60" y1="340" x2="360" y2="340" className="opacity-40" />
      <line x1="60" y1="60" x2="60" y2="340" className="opacity-40" />
      {/* Four bars of increasing height */}
      <rect x="95" y="240" width="50" height="100" rx="3" />
      <rect x="165" y="180" width="50" height="160" rx="3" />
      <rect x="235" y="120" width="50" height="220" rx="3" />
      <rect x="305" y="80" width="50" height="260" rx="3" />
      {/* Value markers on top of each bar */}
      <circle cx="120" cy="230" r="4" fill="currentColor" stroke="none" />
      <circle cx="190" cy="170" r="4" fill="currentColor" stroke="none" />
      <circle cx="260" cy="110" r="4" fill="currentColor" stroke="none" />
      <circle cx="330" cy="70" r="4" fill="currentColor" stroke="none" />
      {/* Grid lines */}
      {[120, 180, 240, 300].map((y) => (
        <line key={y} x1="60" y1={y} x2="360" y2={y} className="opacity-10" />
      ))}
    </svg>
  );
}