// components/about/illustrations/StoryIllustration.tsx
export function StoryIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Map frame */}
      <rect x="40" y="40" width="320" height="320" rx="6" className="opacity-30" />
      {/* Coastline / route */}
      <path d="M 70 300 Q 120 240 180 260 T 300 180" />
      <path d="M 70 300 Q 100 330 160 320 T 260 320" className="opacity-40" />
      {/* City pin 1 */}
      <circle cx="100" cy="270" r="8" />
      <circle cx="100" cy="270" r="16" className="opacity-40" />
      <text x="100" y="305" fontSize="11" textAnchor="middle" className="opacity-70" fill="currentColor" stroke="none">Home</text>
      {/* City pin 2 */}
      <circle cx="230" cy="230" r="8" />
      <circle cx="230" cy="230" r="16" className="opacity-40" />
      {/* City pin 3 */}
      <circle cx="320" cy="170" r="8" />
      <circle cx="320" cy="170" r="16" className="opacity-40" />
      {/* Compass rose */}
      <g transform="translate(330 320)">
        <line x1="0" y1="-20" x2="0" y2="20" />
        <line x1="-20" y1="0" x2="20" y2="0" />
        <polygon points="0,-20 4,-4 0,0 -4,-4" fill="currentColor" stroke="none" className="opacity-70" />
      </g>
      {/* Small dots — a trail of work done along the way */}
      <circle cx="130" cy="255" r="2" fill="currentColor" stroke="none" className="opacity-50" />
      <circle cx="150" cy="245" r="2" fill="currentColor" stroke="none" className="opacity-50" />
      <circle cx="180" cy="235" r="2" fill="currentColor" stroke="none" className="opacity-50" />
      <circle cx="205" cy="228" r="2" fill="currentColor" stroke="none" className="opacity-50" />
      <circle cx="270" cy="200" r="2" fill="currentColor" stroke="none" className="opacity-50" />
      <circle cx="295" cy="185" r="2" fill="currentColor" stroke="none" className="opacity-50" />
    </svg>
  );
}