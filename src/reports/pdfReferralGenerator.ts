import { jsPDF } from 'jspdf';
import type { ScreeningSession } from '../types/session';
import type { ScreeningResult } from '../types/scoring';
import { buildMinimizedQrPayload, serializeQrPayload } from './qrPayload';
import { generateOfflineQrDataUrl } from './qrGenerator';
import { formatShortDate } from '../utils/dateUtils';

/**
 * Generates an offline PHC referral slip PDF directly from the stored/versioned
 * ScreeningResult (never re-computing separate conflicting classifications).
 */
export async function generateReferralPdf(
  session: ScreeningSession,
  result: ScreeningResult,
): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 16;

  // Header band
  doc.setFillColor(28, 36, 51);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(248, 244, 234);
  doc.setFontSize(17);
  doc.text('NINAIVU  -  Screening Summary & PHC Referral', 14, 12);
  doc.setFontSize(9.5);
  doc.text('PROTOTYPE — NOT CLINICALLY VALIDATED | Screening aid only, NOT a diagnosis', 14, 19);

  y = 35;
  doc.setTextColor(28, 36, 51);
  doc.setFontSize(11);
  doc.text(`Study ID: ${result.studyId}`, 14, y);
  doc.text(`Screening Date: ${formatShortDate(session.createdAt)}`, 105, y);
  y += 7;
  doc.text(`Referral To: PHC Medical Officer`, 14, y);
  doc.text(`Worker ID: ${session.workerId}`, 105, y);
  y += 7;
  doc.text(
    `Context: Age ${session.demographics.age} · ${session.demographics.sex} · Schooling: ${session.demographics.schooling} · Kolam: ${session.demographics.kolamHabit}`,
    14,
    y,
  );

  y += 10;
  doc.setDrawColor(214, 207, 194);
  doc.line(14, y, pageWidth - 14, y);
  y += 8;

  // Final traffic-light classification (derived strictly from result)
  const tlLabel =
    result.trafficLight === 'red'
      ? 'RED — REFER TO PHC MEDICAL OFFICER'
      : result.trafficLight === 'amber'
        ? 'AMBER — REPEAT IN 6 MONTHS'
        : result.trafficLight === 'green'
          ? 'GREEN — ROUTINE CARE'
          : 'INDETERMINATE — INCOMPLETE SCREEN';

  doc.setFontSize(12);
  doc.text(`Prototype Result: ${tlLabel}`, 14, y);
  y += 6;
  doc.setFontSize(10);
  const recLines = doc.splitTextToSize(result.recommendationEn, pageWidth - 80);
  doc.text(recLines, 14, y);
  y += recLines.length * 4.5 + 3;

  const participantLine = doc.splitTextToSize(
    `Participant Total (unvalidated): ${result.participantScore} / ${result.participantMaxScore} (available max ${result.completedMaxScore})`,
    pageWidth - 72,
  );
  doc.text(participantLine, 14, y);
  y += participantLine.length * 4.5 + 1;

  if (typeof result.productScore === 'number') {
    const breakdownLine = doc.splitTextToSize(
      `Breakdown: Product ${result.productScore}/${result.productMaxScore ?? 82} + App Process Index ${
        result.processIndex !== null && result.processIndex !== undefined
          ? `${result.processIndex}/${result.processMaxScore ?? 18}`
          : 'Unavailable'
      } (included in total above)`,
      pageWidth - 72,
    );
    doc.text(breakdownLine, 14, y);
    y += breakdownLine.length * 4.5 + 1;
  }

  const familyLine = doc.splitTextToSize(
    `Family Risk Score — Higher indicates more reported difficulties: ${
      result.familyScore !== null
        ? `${result.familyScore} / 8`
        : 'Unavailable / Indeterminate (not counted as normal No)'
    }`,
    pageWidth - 72,
  );
  doc.text(familyLine, 14, y);
  y += familyLine.length * 4.5 + 1;

  if (result.escalatedByFamily) {
    const escLine = doc.splitTextToSize(
      `Escalation Reason: Family Risk Score ${result.familyScore}/8 (>= 3) lifted classification one level.`,
      pageWidth - 72,
    );
    doc.text(escLine, 14, y);
    y += escLine.length * 4.5;
  }

  // Embed offline QR code on right side
  try {
    const qrPayload = serializeQrPayload(buildMinimizedQrPayload(result, session.createdAt));
    const qrDataUrl = await generateOfflineQrDataUrl(qrPayload);
    doc.addImage(qrDataUrl, 'PNG', pageWidth - 52, 46, 36, 36);
    doc.setFontSize(7.5);
    doc.text('Offline QR (No PII)', pageWidth - 50, 85);
  } catch {
    // Skip QR image gracefully if canvas unavailable in headless unit tests
  }

  y = Math.max(y + 6, 94);
  doc.setFontSize(11);
  doc.text('Domain Observations & Percentages', 14, y);
  y += 6;
  doc.setFontSize(9.5);
  for (const obs of result.domainObservations) {
    const statusText = (obs.statusLabelEn ?? obs.status).toUpperCase();
    const pctTag =
      obs.domain !== 'family' && typeof obs.percentage === 'number'
        ? ` (${obs.score}/${obs.maxScore}, ${obs.percentage}%)`
        : '';
    const line = `• ${obs.labelEn}${pctTag} [${statusText}]: ${obs.summaryEn}`;
    const wrapped = doc.splitTextToSize(line, pageWidth - 28);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 4.5 + 1.5;
  }

  y += 3;
  doc.setFontSize(11);
  doc.text('Fitness, Unavailable Measures & Limitations', 14, y);
  y += 6;
  doc.setFontSize(9.5);
  if (result.fitnessFlags.length === 0) {
    doc.text('• No vision, hearing, finger-drawing, or acute alertness flags recorded.', 14, y);
    y += 5;
  } else {
    for (const f of result.fitnessFlags) {
      doc.text(`• ${f.labelEn}`, 14, y);
      y += 5;
    }
  }

  if (result.missingTasks.length > 0) {
    const missLines = doc.splitTextToSize(
      `• Unavailable/skipped measures (not treated as normal): ${result.missingTasks.join(', ')}`,
      pageWidth - 28,
    );
    doc.text(missLines, 14, y);
    y += missLines.length * 4.5 + 2;
  }

  y += 4;
  doc.setDrawColor(214, 207, 194);
  doc.line(14, y, pageWidth - 14, y);
  y += 6;
  doc.setFontSize(8.5);
  const disclaimer = doc.splitTextToSize(
    `Disclaimer: Ninaivu is a literacy-free screening aid and does NOT provide a clinical diagnosis of dementia. Scoring config: ${result.scoringVersion} (PROTOTYPE — NOT CLINICALLY VALIDATED; placeholder process bounds and cut-offs require clinical pilot validation).`,
    pageWidth - 28,
  );
  doc.text(disclaimer, 14, y);

  return doc;
}

export async function downloadReferralPdf(
  session: ScreeningSession,
  result: ScreeningResult,
): Promise<void> {
  const doc = await generateReferralPdf(session, result);
  doc.save(`ninaivu-referral-${result.studyId}.pdf`);
}
