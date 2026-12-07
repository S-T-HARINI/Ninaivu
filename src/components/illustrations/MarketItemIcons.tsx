import React from 'react';
import { BananaSvg, GuavaSvg, MangoSvg } from './FruitIcons';

export const MarketItemIcon: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-12 h-12',
}) => {
  switch (itemId) {
    case 'tomato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="36" r="17" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M25 20 L32 24 L39 20 L34 25 L32 15 L30 25 Z" fill="#15803D" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );
    case 'onion':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M32 14 C36 22, 48 27, 48 39 C48 48, 41 53, 32 53 C23 53, 16 48, 16 39 C16 27, 28 22, 32 14 Z"
            fill="#9D4E7B"
            stroke="#581C47"
            strokeWidth="2.5"
          />
          <path d="M27 25 C25 34, 26 44, 29 51 M37 25 C39 34, 38 44, 35 51" fill="none" stroke="#F3D5E6" strokeWidth="1.5" />
        </svg>
      );
    case 'brinjal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M34 18 C43 22, 47 36, 42 47 C38 54, 25 54, 22 45 C19 36, 25 22, 34 18 Z"
            fill="#5B21B6"
            stroke="#3B0764"
            strokeWidth="2.5"
          />
          <path d="M27 21 C30 15, 38 15, 40 21 L34 24 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M34 16 L35 10" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'banana':
      return <BananaSvg className={className} />;
    case 'mango':
      return <MangoSvg className={className} />;
    case 'guava':
      return <GuavaSvg className={className} />;
    case 'coconut':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#6D4C41" stroke="#3E2723" strokeWidth="2.5" />
          <circle cx="27" cy="28" r="2.2" fill="#3E2723" />
          <circle cx="34" cy="27" r="2.2" fill="#3E2723" />
          <circle cx="31" cy="33" r="2.2" fill="#3E2723" />
        </svg>
      );
    case 'potato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="34" rx="19" ry="14" transform="rotate(-12 32 34)" fill="#C89D66" stroke="#78552B" strokeWidth="2.5" />
          <circle cx="25" cy="32" r="1.5" fill="#78552B" />
          <circle cx="38" cy="37" r="1.5" fill="#78552B" />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 22 L42 26 L22 52 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 23 L30 13 M35 24 L40 14" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'garlic':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 14 C35 23, 47 28, 47 40 C47 48, 40 52, 32 52 C24 52, 17 48, 17 40 C17 28, 29 23, 32 14 Z" fill="#F5F0E6" stroke="#A89F91" strokeWidth="2.5" />
          <path d="M32 18 L32 51 M25 27 C23 36, 24 46, 27 51 M39 27 C41 36, 40 46, 37 51" fill="none" stroke="#C7BEB0" strokeWidth="1.5" />
        </svg>
      );
    case 'ginger':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 40 C16 32, 24 30, 30 32 L34 22 C36 18, 43 20, 42 26 L39 34 C46 34, 50 40, 46 46 C40 50, 22 49, 16 40 Z" fill="#D4A359" stroke="#855E22" strokeWidth="2.5" />
        </svg>
      );
    case 'okra':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 18 C28 16, 42 36, 44 50 C36 47, 22 30, 22 18 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
        </svg>
      );
    case 'drumstick':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 48 L48 16" stroke="#15803D" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="16" fill="#D8E5F5" stroke="#1C2433" strokeWidth="2" />
        </svg>
      );
  }
};
