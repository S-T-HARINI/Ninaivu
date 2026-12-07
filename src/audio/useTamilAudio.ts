import { useCallback, useEffect, useState } from 'react';
import { tamilAudioController } from './tamilAudioPlayer';
import { AUDIO_SCRIPT_MAP } from '../constants/audioManifest';
import type { VoiceSpeed } from '../types/common';

export function useTamilAudio(voiceSpeed: VoiceSpeed) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [usingDevFallback, setUsingDevFallback] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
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
      setAutoplayBlocked(false);
      const res = await tamilAudioController.playScript(audioKey, voiceSpeed, {
        onAutoplayBlocked: () => setAutoplayBlocked(true),
        onFallbackUsed: () => setUsingDevFallback(true),
      });
      if (!res.usedFallback) setUsingDevFallback(false);
      setIsPlaying(false);
      setActiveKey((prev) => (prev === audioKey ? null : prev));
      if (!res.autoplayBlocked) {
        setPlayCount((c) => c + 1);
      }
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
    autoplayBlocked,
    playCount,
    play,
    stop,
    getScript,
  };
}
