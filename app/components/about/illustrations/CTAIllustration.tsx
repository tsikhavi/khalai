// components/about/illustrations/CTAIllustration.tsx
export function CTAIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Envelope body */}
      <rect x="80" y="150" width="240" height="160" rx="4" />
      {/* Flap (open) */}
      <path d="M 80 150 L 200 250 L 320 150" />
      {/* Letter peeking out */}
      <rect x="110" y="80" width="180" height="160" rx="2" className="opacity-70" />
      {/* Lines on the letter */}
      <line x1="130" y1="110" x2="270" y2="110" className="opacity-40" />
      <line x1="130" y1="130" x2="250" y2="130" className="opacity-40" />
      <line x1="130" y1="150" x2="240" y2="150" className="opacity-40" />
      <line x1="130" y1="170" x2="200" y2="170" className="opacity-40" />
      {/* Seal */}
      <circle cx="200" cy="250" r="14" className="opacity-40" />
      <circle cx="200" cy="250" r="6" fill="currentColor" stroke="none" className="opacity-70" />
      {/* Small motion lines indicating a letter in transit */}
      <path d="M 60 180 Q 40 180 30 170" className="opacity-30" />
      <path d="M 60 200 Q 30 200 20 190" className="opacity-30" />
      <path d="M 340 180 Q 360 180 370 170" className="opacity-30" />
      <path d="M 340 200 Q 370 200 380 190" className="opacity-30" />
    </svg>
  );
}