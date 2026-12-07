import React from 'react';
import type { CurrencyDenomination } from '../../constants/currencyProblems';

interface CurrencyButtonVisualProps {
  denom: CurrencyDenomination;
  compact?: boolean;
}

export const CurrencyVisual: React.FC<CurrencyButtonVisualProps> = ({
  denom,
  compact = false,
}) => {
  if (denom.kind === 'coin') {
    const sizeClass = compact ? 'w-11 h-11 text-sm' : 'w-14 h-14 text-lg';
    return (
      <span
        className={`${sizeClass} inline-flex items-center justify-center rounded-full font-bold text-[#1C2433] border-2 border-[#7C6324] shadow-sm`}
        style={{ backgroundColor: denom.colorHex }}
      >
        {denom.label}
      </span>
    );
  }

  const noteClass = compact ? 'px-3 py-1.5 text-sm' : 'px-5 py-3 text-lg';
  return (
    <span
      className={`${noteClass} inline-flex items-center justify-center rounded-lg font-bold text-[#1C2433] border-2 border-[#475569] shadow-sm tracking-tight`}
      style={{ backgroundColor: denom.colorHex }}
    >
      <span className="border border-dashed border-[#1C2433]/35 rounded px-2 py-0.5">
        {denom.label}
      </span>
    </span>
  );
};
