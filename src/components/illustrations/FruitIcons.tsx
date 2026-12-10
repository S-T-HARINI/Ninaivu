import React from 'react';

export const MangoSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path
      d="M36 14 C48 16, 52 30, 44 42 C38 51, 24 52, 18 46 C14 42, 18 36, 20 30 C22 22, 26 12, 36 14 Z"
      fill="#F59E0B"
      stroke="#A54520"
      strokeWidth="2.5"
    />
    <path d="M35 14 C36 9, 41 7, 45 9 C42 13, 38 14, 35 14 Z" fill="#2E7D32" />
  </svg>
);

export const GuavaSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <circle cx="32" cy="35" r="17" fill="#7CB342" stroke="#33691E" strokeWidth="2.5" />
    <path d="M32 18 L32 12" stroke="#5D4037" strokeWidth="3" strokeLinecap="round" />
    <path d="M32 15 C38 11, 44 12, 45 16 C40 19, 35 18, 32 15 Z" fill="#558B2F" />
  </svg>
);

export const PomegranateSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Crown */}
    <path
      d="M25 18 L28 11 L32 15 L36 11 L39 18 Z"
      fill="#B91C1C"
      stroke="#7F1D1D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Pomegranate body */}
    <circle cx="32" cy="35" r="17" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
    {/* Subtle highlight & arils */}
    <path d="M23 27 C20 32, 20 40, 24 44" fill="none" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
    <circle cx="38" cy="33" r="2.2" fill="#991B1B" />
    <circle cx="41" cy="39" r="2.2" fill="#991B1B" />
    <circle cx="35" cy="42" r="2.2" fill="#991B1B" />
  </svg>
);
