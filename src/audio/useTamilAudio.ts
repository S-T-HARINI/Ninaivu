import { useCallback, useEffect, useState } from 'react';
import { tamilAudioController } from './tamilAudioPlayer';
import { AUDIO_SCRIPT_MAP } from '../constants/audioManifest';
import type { VoiceSpeed } from '../types/common';

export function useTamilAudio(voiceSpeed: VoiceSpeed) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [usingDevFallback, setUsingDevFallback] = useState(false);
  const [playCount, setPlayCount] = useState(0);

  const stop = useCallback(() => {
    tamilAudioController.stop();
    setIsPlaying(false);
    setActiveKey(null);
  }, []);

  const play = useCallback(
    async (audioKey: string) => {
      setActiveKey(audioKey);
      setIsPlaying(true);
      const res = await tamilAudioController.playScript(audioKey, voiceSpeed, {
        onFallbackUsed: () => setUsingDevFallback(true),
      });
      if (!res.usedFallback) setUsingDevFallback(false);
      setIsPlaying(false);
      setPlayCount((c) => c + 1);
    },
    [voiceSpeed],
  );

  useEffect(() => {
    return () => {
      tamilAudioController.stop();
    };
  }, []);

  const getScript = useCallback((audioKey: string) => AUDIO_SCRIPT_MAP[audioKey] ?? null, []);

  return {
    isPlaying,
    activeKey,
    usingDevFallback,
    playCount,
    play,
    stop,
    getScript,
  };
}
