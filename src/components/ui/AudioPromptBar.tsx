import React from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { AUDIO_SCRIPT_MAP } from '../../constants/audioManifest';
import { useSettings } from '../../context/SettingsContext';

interface AudioPromptBarProps {
  audioKey: string;
  isPlaying: boolean;
  usingDevFallback?: boolean;
  autoplayBlocked?: boolean;
  disabled?: boolean;
  onPlay: () => void;
  /** Optional custom short label; defaults to script's Tamil prompt */
  customLabel?: string;
}

export const AudioPromptBar: React.FC<AudioPromptBarProps> = ({
  audioKey,
  isPlaying,
  usingDevFallback = false,
  autoplayBlocked = false,
  disabled = false,
  onPlay,
  customLabel,
}) => {
  const { settings } = useSettings();
  const script = AUDIO_SCRIPT_MAP[audioKey];
  const label = customLabel ?? script?.tamilScript ?? '';

  return (
    <div className="bg-white/85 border border-[#D6CFC2] rounded-2xl p-2.5 flex items-center gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={onPlay}
        aria-label="Play or replay Tamil instruction"
        className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-white shadow-sm transition-transform active:scale-95 disabled:opacity-45 ${
          isPlaying ? 'bg-[#14545D] ring-4 ring-[#14545D]/25' : 'bg-[#A54520]'
        }`}
      >
        {isPlaying ? (
          <Volume2 className="w-6 h-6 animate-pulse" aria-hidden="true" />
        ) : (
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className="font-tamil text-sm font-medium text-[#1C2433] leading-snug">{label}</p>
        <div className="flex items-center flex-wrap gap-2 mt-1">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F8F4EA] text-[#1C2433]/80 border border-[#D6CFC2]">
            {settings.voiceSpeed === 'slow' ? '0.85× Slow' : '1.0× Normal'}
          </span>
          {autoplayBlocked && (
            <span className="text-[11px] text-[#14545D] font-semibold">
              Tap speaker button to hear Tamil instruction
            </span>
          )}
          {usingDevFallback && (
            <span className="text-[11px] text-[#A54520] font-medium">
              Dev audio fallback (audio file pending)
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
