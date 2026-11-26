import React from 'react';

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const ProofLoopLogo: React.FC<LogoProps> = ({
  size = 28,
  showWordmark = true,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="proofloop-orbit" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="#0D1322" stroke="#1E293B" strokeWidth="1.2" />
        {/* Outer orbit ring */}
        <ellipse
          cx="18"
          cy="18"
          rx="11.5"
          ry="7"
          transform="rotate(-28 18 18)"
          stroke="url(#proofloop-orbit)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Inner intersecting verification loop */}
        <ellipse
          cx="18"
          cy="18"
          rx="11.5"
          ry="7"
          transform="rotate(32 18 18)"
          stroke="#3B82F6"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Verified core node */}
        <circle cx="18" cy="18" r="3" fill="#10B981" />
        {/* Orbit satellite dot */}
        <circle cx="27.2" cy="12.5" r="2" fill="#60A5FA" />
      </svg>
      {showWordmark && (
        <span className="font-semibold tracking-tight text-slate-50 text-base">
          Proof<span className="text-blue-400">Loop</span>
        </span>
      )}
    </span>
  );
};
