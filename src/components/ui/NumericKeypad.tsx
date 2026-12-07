import React from 'react';
import { Delete } from 'lucide-react';

interface NumericKeypadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  deleteLabel?: string;
}

export const NumericKeypad: React.FC<NumericKeypadProps> = ({
  onDigit,
  onDelete,
  deleteLabel = 'Delete',
}) => {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="PIN numeric keypad">
      {digits.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDigit(d)}
          className="min-h-[54px] rounded-xl border border-[#D6CFC2] bg-white hover:bg-[#F8F4EA] active:bg-[#D8E5F5] text-xl font-bold text-[#1C2433] shadow-sm"
        >
          {d}
        </button>
      ))}
      <div aria-hidden="true" />
      <button
        type="button"
        onClick={() => onDigit('0')}
        className="min-h-[54px] rounded-xl border border-[#D6CFC2] bg-white hover:bg-[#F8F4EA] active:bg-[#D8E5F5] text-xl font-bold text-[#1C2433] shadow-sm"
      >
        0
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={deleteLabel}
        className="min-h-[54px] rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] hover:bg-[#F4D1C5]/50 text-sm font-semibold text-[#1C2433] flex items-center justify-center gap-1"
      >
        <Delete className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
};
