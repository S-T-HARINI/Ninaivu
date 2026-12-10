import React, { useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import { evaluateKolamStructure, computeChecklistTotal } from '../../kolam/structuralScorer';
import type { KolamStroke, KolamStructuralChecklist } from '../../types/kolam';

interface KolamWorkerVerificationPanelProps {
  strokes: KolamStroke[];
  overrides: KolamStructuralChecklist['workerOverrides'] | undefined;
  onChangeOverrides: (next: KolamStructuralChecklist['workerOverrides'] | undefined) => void;
}

export const KolamWorkerVerificationPanel: React.FC<KolamWorkerVerificationPanelProps> = ({
  strokes,
  overrides,
  onChangeOverrides,
}) => {
  const [open, setOpen] = useState(false);
  const preview = evaluateKolamStructure(strokes, overrides);

  const toggleBool = (
    key: 'centerRing' | 'noDotCollisions' | 'allLoopsClosedNoLooseEnds' | 'fourWaySymmetry' | 'noStrayLines',
  ) => {
    const currentVal = preview[key];
    onChangeOverrides({
      ...overrides,
      [key]: !currentVal,
    });
  };

  const toggleCorner = (idx: 0 | 1 | 2 | 3) => {
    const next = [...preview.cornerLoops] as [boolean, boolean, boolean, boolean];
    next[idx] = !next[idx];
    onChangeOverrides({ ...overrides, cornerLoops: next });
  };

  const toggleSide = (idx: 0 | 1 | 2 | 3) => {
    const next = [...preview.sideLoops] as [boolean, boolean, boolean, boolean];
    next[idx] = !next[idx];
    onChangeOverrides({ ...overrides, sideLoops: next });
  };

  const cycleCrossings = () => {
    const nextPts: 0 | 1 | 2 =
      preview.crossingsPoints === 0 ? 1 : preview.crossingsPoints === 1 ? 2 : 0;
    onChangeOverrides({ ...overrides, crossingsPoints: nextPts });
  };

  return (
    <div className="rounded-xl border border-[#D6CFC2] bg-white/85 px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[11px] font-semibold text-[#14545D] inline-flex items-center gap-1 min-h-[32px]"
        >
          {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>
            {open ? 'Hide worker checklist' : 'Worker: verify 15-pt checklist'}
          </span>
        </button>
        <span className="text-[11px] font-bold text-[#1C2433]">
          {open ? `${computeChecklistTotal(preview)}/15 (${preview.source === 'worker_verified' ? 'verified' : 'auto'})` : 'Worker only'}
        </span>
      </div>

      {open && (
        <div className="mt-2 pt-2 border-t border-[#D6CFC2]/70 flex flex-col gap-2 text-[11px]">
          <div className="flex items-center justify-between text-[#1C2433]/75">
            <span>Auto + worker checklist (hidden from participant when collapsed)</span>
            {overrides && (
              <button
                type="button"
                onClick={() => onChangeOverrides(undefined)}
                className="text-[#A54520] font-semibold underline"
              >
                Reset auto
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1">
            {(['TL', 'TR', 'BL', 'BR'] as const).map((label, idx) => {
              const i = idx as 0 | 1 | 2 | 3;
              const ok = preview.cornerLoops[i];
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleCorner(i)}
                  className={`py-1 px-1.5 rounded border font-semibold inline-flex items-center justify-center gap-1 ${
                    ok ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
                  }`}
                >
                  {ok && <Check className="w-3 h-3" />}
                  <span>Corner {label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-1">
            {(['Top', 'Right', 'Bot', 'Left'] as const).map((label, idx) => {
              const i = idx as 0 | 1 | 2 | 3;
              const ok = preview.sideLoops[i];
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleSide(i)}
                  className={`py-1 px-1.5 rounded border font-semibold inline-flex items-center justify-center gap-1 ${
                    ok ? 'bg-[#D6EBDD] border-[#14545D] text-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
                  }`}
                >
                  {ok && <Check className="w-3 h-3" />}
                  <span>Side {label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => toggleBool('centerRing')}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.centerRing ? 'bg-[#D6EBDD] border-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              Centre ring ({preview.centerRing ? '1' : '0'}/1)
            </button>
            <button
              type="button"
              onClick={cycleCrossings}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.crossingsPoints > 0
                  ? 'bg-[#D6EBDD] border-[#14545D]'
                  : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              Crossings ({preview.crossingsPoints}/2 · auto {preview.crossingsMatchedCount}/8)
            </button>
            <button
              type="button"
              onClick={() => toggleBool('noDotCollisions')}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.noDotCollisions ? 'bg-[#D6EBDD] border-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              No dot hit ({preview.noDotCollisions ? '1' : '0'}/1)
            </button>
            <button
              type="button"
              onClick={() => toggleBool('allLoopsClosedNoLooseEnds')}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.allLoopsClosedNoLooseEnds
                  ? 'bg-[#D6EBDD] border-[#14545D]'
                  : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              Closed loops ({preview.allLoopsClosedNoLooseEnds ? '1' : '0'}/1)
            </button>
            <button
              type="button"
              onClick={() => toggleBool('fourWaySymmetry')}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.fourWaySymmetry ? 'bg-[#D6EBDD] border-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              4-way sym ({preview.fourWaySymmetry ? '1' : '0'}/1)
            </button>
            <button
              type="button"
              onClick={() => toggleBool('noStrayLines')}
              className={`py-1 px-2 rounded border font-semibold ${
                preview.noStrayLines ? 'bg-[#D6EBDD] border-[#14545D]' : 'bg-[#F8F4EA] border-[#D6CFC2]'
              }`}
            >
              No stray lines ({preview.noStrayLines ? '1' : '0'}/1)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
