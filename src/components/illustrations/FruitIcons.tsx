import React from 'react';

export const BananaSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path
      d="M14 42 C24 48, 44 42, 50 18 C52 14, 48 12, 46 15 C40 32, 24 36, 16 34 C12 33, 11 40, 14 42 Z"
      fill="#F4C542"
      stroke="#9C7A14"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M47 15 L51 11" stroke="#6E4E1E" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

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
