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
    const coinSize =
      denom.value === 5
        ? compact
          ? 'w-11 h-11 text-sm'
          : 'w-14 h-14 text-lg'
        : denom.value === 2
          ? compact
            ? 'w-10 h-10 text-xs'
            : 'w-12 h-12 text-base'
          : compact
            ? 'w-9 h-9 text-xs'
            : 'w-11 h-11 text-sm';

    return (
      <span
        className={`${coinSize} inline-flex items-center justify-center rounded-full font-bold text-[#1C2433] border-2 border-[#7C6324] shadow-sm`}
        style={{ backgroundColor: denom.colorHex }}
      >
        {denom.label}
      </span>
    );
  }

  // Note sizing proportional to denomination value (50 > 20 > 10) without copying official RBI designs
  const noteSize =
    denom.value === 50
      ? compact
        ? 'px-3.5 py-1.5 text-sm'
        : 'px-6 py-3 text-lg'
      : denom.value === 20
        ? compact
          ? 'px-3 py-1.5 text-sm'
          : 'px-5 py-2.5 text-base'
        : compact
          ? 'px-2.5 py-1 text-xs'
          : 'px-4 py-2 text-base';

  return (
    <span
      className={`${noteSize} inline-flex items-center justify-center rounded-lg font-bold text-[#1C2433] border-2 border-[#475569] shadow-sm tracking-tight`}
      style={{ backgroundColor: denom.colorHex }}
    >
      <span className="border border-dashed border-[#1C2433]/35 rounded px-2 py-0.5">
        {denom.label}
      </span>
    </span>
  );
};
