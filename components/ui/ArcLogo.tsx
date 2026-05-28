export function ArcLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="arcGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b7ef6" />
          <stop offset="100%" stopColor="#7c5cfc" />
        </linearGradient>
        <linearGradient id="arcGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c5cfc" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <path d="M10 85 L42 15 L50 30 L25 85 Z" fill="url(#arcGrad1)" opacity="0.95" />
      <path d="M90 85 L58 15 L50 30 L75 85 Z" fill="url(#arcGrad1)" opacity="0.95" />
      <rect x="30" y="68" width="25" height="3.5" rx="1.75" fill="url(#arcGrad2)" opacity="0.8" />
      <rect x="30" y="75" width="18" height="3.5" rx="1.75" fill="url(#arcGrad2)" opacity="0.6" />
      <path d="M32 52 L68 52 L65 45 L35 45 Z" fill="url(#arcGrad2)" opacity="0.7" />
    </svg>
  );
}
