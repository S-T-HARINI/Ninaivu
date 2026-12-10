import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import {
  getActiveScoringConfig,
  resetScoringConfigToDefault,
  saveScoringConfig,
} from '../../db/scoringConfigRepo';
import type { ScoringConfig } from '../../types/scoring';

interface ScoringConfigEditorProps {
  open: boolean;
  onClose: () => void;
}

export const ScoringConfigEditor: React.FC<ScoringConfigEditorProps> = ({ open, onClose }) => {
  const [config, setConfig] = useState<ScoringConfig | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (open) {
      setSavedMsg(false);
      void getActiveScoringConfig().then(setConfig);
    }
  }, [open]);

  if (!open || !config) return null;

  const handleSave = async () => {
    const saved = await saveScoringConfig(config);
    setConfig(saved);
    setSavedMsg(true);
  };

  const handleReset = async () => {
    const reset = await resetScoringConfigToDefault();
    setConfig(reset);
    setSavedMsg(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C2433]/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#D6CFC2] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C2433]">
            Clinician Scoring Rules (Prototype)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scoring config"
            className="p-2 rounded-lg hover:bg-[#F8F4EA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs bg-[#F7E3AC]/70 border border-[#D6CFC2] rounded-xl p-2.5 text-[#1C2433]">
          Version: <strong>{config.version}</strong>. Weights and ROC cut-offs are configurable placeholders pending pilot validation.
        </p>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <label className="flex flex-col gap-1">
            <span className="font-semibold">Version tag</span>
            <input
              type="text"
              value={config.version}
              onChange={(e) => setConfig({ ...config, version: e.target.value })}
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Red cut-off (&lt; {config.scaleMax})</span>
            <input
              type="number"
              value={config.thresholds.redUpperBound}
              onChange={(e) =>
                setConfig({
                  ...config,
                  thresholds: {
                    ...config.thresholds,
                    redUpperBound: Number(e.target.value) || 0,
                  },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Green cut-off (&ge;)</span>
            <input
              type="number"
              value={config.thresholds.amberUpperBound}
              onChange={(e) =>
                setConfig({
                  ...config,
                  thresholds: {
                    ...config.thresholds,
                    amberUpperBound: Number(e.target.value) || 0,
                  },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Family risk escalation (&ge;)</span>
            <input
              type="number"
              value={config.thresholds.familyUpgradeThreshold}
              onChange={(e) =>
                setConfig({
                  ...config,
                  thresholds: {
                    ...config.thresholds,
                    familyUpgradeThreshold: Number(e.target.value) || 0,
                  },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Normal kolam min (0–15)</span>
            <input
              type="number"
              value={config.thresholds.normalKolamChecklistMin}
              onChange={(e) =>
                setConfig({
                  ...config,
                  thresholds: {
                    ...config.thresholds,
                    normalKolamChecklistMin: Number(e.target.value) || 0,
                  },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Kolam copy checklist max</span>
            <input
              type="number"
              value={config.weights.kolamCopyChecklistMax}
              onChange={(e) =>
                setConfig({
                  ...config,
                  weights: { ...config.weights, kolamCopyChecklistMax: Number(e.target.value) || 0 },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold">Kolam recall checklist max</span>
            <input
              type="number"
              value={config.weights.kolamRecallChecklistMax}
              onChange={(e) =>
                setConfig({
                  ...config,
                  weights: { ...config.weights, kolamRecallChecklistMax: Number(e.target.value) || 0 },
                })
              }
              className="border border-[#D6CFC2] rounded-lg px-2.5 py-2"
            />
          </label>
        </div>

        {savedMsg && (
          <p className="text-xs font-semibold text-[#14545D]">Saved updated scoring configuration.</p>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={() => void handleReset()}
            className="min-h-[44px] px-3 rounded-xl border border-[#D6CFC2] bg-[#F8F4EA] text-xs font-semibold inline-flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="flex-1 min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] text-sm font-bold inline-flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
          >
            <Save className="w-4 h-4" />
            Save Config
          </button>
        </div>
      </div>
    </div>
  );
};
