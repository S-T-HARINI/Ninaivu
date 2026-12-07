import type { ScreeningResult } from '../types/scoring';

export interface MinimizedReferralQrPayload {
  app: 'ninaivu';
  proto: true;
  id: string;
  date: string;
  tl: ScreeningResult['trafficLight'];
  ps: string;
  fs: string;
  flags: string[];
  ver: string;
}

/**
 * Builds a strictly minimized, non-identifying QR payload for offline PHC Medical Officer reading.
 * Never includes names, raw strokes, audio, or demographics beyond anonymous study ID & flags.
 */
export function buildMinimizedQrPayload(
  result: ScreeningResult,
  screenedAtMs: number,
): MinimizedReferralQrPayload {
  return {
    app: 'ninaivu',
    proto: true,
    id: result.studyId,
    date: new Date(screenedAtMs).toISOString().slice(0, 10),
    tl: result.trafficLight,
    ps: `${result.participantScore}/${result.completedMaxScore}`,
    fs: result.familyScore !== null ? `${result.familyScore}/8` : 'NA',
    flags: result.fitnessFlags.map((f) => f.code),
    ver: result.scoringVersion,
  };
}

export function serializeQrPayload(payload: MinimizedReferralQrPayload): string {
  return JSON.stringify(payload);
}
