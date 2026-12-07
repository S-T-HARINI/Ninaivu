import type { ScreeningResult } from '../types/scoring';
import { formatShortDate } from '../utils/dateUtils';

export function buildMinimizedReferralText(
  result: ScreeningResult,
  screenedAtMs: number,
): string {
  const flags =
    result.fitnessFlags.length > 0
      ? `Flags: ${result.fitnessFlags.map((f) => f.labelEn).join(', ')}`
      : 'Flags: None';
  return [
    `Ninaivu Screening Referral (Prototype — Not a diagnosis)`,
    `Study ID: ${result.studyId}`,
    `Date: ${formatShortDate(screenedAtMs)}`,
    `To: PHC Medical Officer`,
    `Outcome: ${result.trafficLight.toUpperCase()} — ${result.recommendationEn}`,
    flags,
  ].join('\n');
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildSmsShareUrl(text: string): string {
  return `sms:?body=${encodeURIComponent(text)}`;
}

export async function shareReferralViaWebShare(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'Ninaivu PHC Referral',
        text,
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
