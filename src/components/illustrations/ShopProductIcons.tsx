import React from 'react';
import type { ShopProductKey } from '../../constants/currencyProblems';

export const ShopProductIcon: React.FC<{ productKey: ShopProductKey; className?: string }> = ({
  productKey,
  className = 'w-12 h-12',
}) => {
  switch (productKey) {
    case 'milk_packet':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Sealed milk sachet */}
          <rect x="16" y="14" width="32" height="38" rx="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
          <line x1="16" y1="20" x2="48" y2="20" stroke="#0284C7" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="32" cy="34" r="7" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M32 29 C35 33, 35 37, 32 39 C29 37, 29 33, 32 29 Z" fill="#38BDF8" />
        </svg>
      );
    case 'soap':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="22" width="36" height="22" rx="10" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
          <ellipse cx="32" cy="33" rx="11" ry="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="20" cy="16" r="3" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
          <circle cx="28" cy="14" r="2.2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
        </svg>
      );
    case 'tea_powder':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="18" y="14" width="28" height="36" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
          <rect x="21" y="22" width="22" height="16" rx="2" fill="#FEF3C7" />
          {/* Tea leaf emblem */}
          <path d="M27 33 C28 26, 35 25, 37 29 C35 34, 29 35, 27 33 Z" fill="#15803D" />
        </svg>
      );
    case 'oil':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="27" y="10" width="10" height="6" rx="1.5" fill="#B45309" />
          <path d="M26 16 L38 16 L43 26 L43 50 C43 52, 41 53, 39 53 L25 53 C23 53, 21 52, 21 50 L21 26 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
          <rect x="24" y="30" width="16" height="13" rx="2" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      );
    case 'biscuits':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="20" width="36" height="24" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <circle cx="24" cy="29" r="1.6" fill="#78350F" />
          <circle cx="32" cy="29" r="1.6" fill="#78350F" />
          <circle cx="40" cy="29" r="1.6" fill="#78350F" />
          <circle cx="24" cy="35" r="1.6" fill="#78350F" />
          <circle cx="32" cy="35" r="1.6" fill="#78350F" />
          <circle cx="40" cy="35" r="1.6" fill="#78350F" />
        </svg>
      );
  }
};
