import { useCallback, useEffect, useRef, useState } from 'react';
import { LocalSpeechRecorder, type RecordedAudioOutput } from './speechRecorder';
import { analyzeEncodedAudioBlob } from './vadAnalyzer';
import type { SpeechCaptureStatus, SpeechFeatures } from '../types/speech';

export function useSpeechCapture(maxDurationSeconds: number = 60) {
  const recorderRef = useRef<LocalSpeechRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [status, setStatus] = useState<SpeechCaptureStatus | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | undefined>(undefined);
  const [capturedMimeType, setCapturedMimeType] = useState<string | undefined>(undefined);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopRecording = useCallback(async (): Promise<{
    output: RecordedAudioOutput;
    features: SpeechFeatures | null;
  } | null> => {
    clearTimer();
    const rec = recorderRef.current;
    if (!rec) {
      setIsRecording(false);
      return null;
    }
    const output = await rec.stop();
    setIsRecording(false);
    setStatus(output.status);
    setErrorDetail(output.errorDetail);
    setCapturedMimeType(output.mimeType);

    let features: SpeechFeatures | null = null;
    if (output.status === 'completed' && output.blob && output.blob.size > 0) {
      features = await analyzeEncodedAudioBlob(
        output.blob,
        output.liveRmsFrames,
        output.durationMs,
      );
    }
    return { output, features };
  }, []);

  const startRecording = useCallback(async () => {
    clearTimer();
    setElapsedSeconds(0);
    setErrorDetail(undefined);
    const rec = new LocalSpeechRecorder();
    recorderRef.current = rec;
    const res = await rec.start();
    if (!res.ok) {
      setStatus(res.status);
      setErrorDetail(res.detail);
      setIsRecording(false);
      return false;
    }
    setCapturedMimeType(res.mimeType);
    setIsRecording(true);
    setStatus(null);
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= maxDurationSeconds) {
          clearTimer();
        }
        return next;
      });
    }, 1000);
    return true;
  }, [maxDurationSeconds]);

  const cleanup = useCallback(() => {
    clearTimer();
    recorderRef.current?.cleanup();
    recorderRef.current = null;
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    isRecording,
    elapsedSeconds,
    status,
    errorDetail,
    capturedMimeType,
    startRecording,
    stopRecording,
    cleanup,
  };
}
