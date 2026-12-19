// components/about/illustrations/MethodIllustration.tsx
export function MethodIllustration() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round">
      {/* Curving path */}
      <path d="M 60 300 Q 120 180 200 220 T 340 100" />
      {/* Five numbered nodes */}
      {[
        {x: 60, y: 300, n: '01'},
        {x: 130, y: 210, n: '02'},
        {x: 200, y: 220, n: '03'},
        {x: 270, y: 170, n: '04'},
        {x: 340, y: 100, n: '05'},
      ].map(({x, y, n}) => (
        <g key={n}>
          <circle cx={x} cy={y} r="14" fill="currentColor" className="opacity-10" />
          <circle cx={x} cy={y} r="8" />
          <text
            x={x}
            y={y + 4}
            fontSize="9"
            fontWeight="600"
            textAnchor="middle"
            fill="currentColor"
            stroke="none">
            {n}
          </text>
        </g>
      ))}
      {/* Scale ticks at bottom */}
      <line x1="60" y1="350" x2="340" y2="350" className="opacity-30" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={60 + i * 70}
          y1="346"
          x2={60 + i * 70}
          y2="354"
          className="opacity-40"
        />
      ))}
    </svg>
  );
}