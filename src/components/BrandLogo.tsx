import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#101019" stroke="#7C3AED" strokeOpacity="0.45" strokeWidth="1.5" />
        <defs>
          <linearGradient id="zaxMarkGrad" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <path
          d="M11 12.5H29L15 27.5H29"
          stroke="url(#zaxMarkGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="12.5" r="2" fill="#22D3EE" />
      </svg>
      {!compact && (
        <span className="font-display font-bold tracking-tight text-base text-slate-900 dark:text-white whitespace-nowrap">
          ZAX AI EDUCATION
        </span>
      )}
    </span>
  );
};
