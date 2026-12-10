import React, { useEffect, useState } from 'react';
import { Download, Printer, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { KolamLogoSvg } from '../components/kolam/KolamLogoSvg';
import { useScreening } from '../context/ScreeningContext';
import { buildMinimizedQrPayload, serializeQrPayload } from '../reports/qrPayload';
import { generateOfflineQrDataUrl } from '../reports/qrGenerator';
import { downloadReferralPdf } from '../reports/pdfReferralGenerator';
import {
  buildMinimizedReferralText,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
  shareReferralViaWebShare,
} from '../reports/shareHelper';
import { formatShortDate } from '../utils/dateUtils';
import { ROUTES } from '../constants/routes';

export const Screen16ReferralSlip: React.FC = () => {
  const navigate = useNavigate();
  const { activeSession, scheduleFollowUpAction, clearActiveSessionFromMemory } = useScreening();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const result = activeSession?.result;

  useEffect(() => {
    if (!activeSession || !result) return;
    const payload = serializeQrPayload(buildMinimizedQrPayload(result, activeSession.createdAt));
    void generateOfflineQrDataUrl(payload).then(setQrDataUrl);
  }, [activeSession, result]);

  if (!activeSession || !result) {
    return (
      <WorkerShell title="Referral slip">
        <p className="text-sm">No active referral to show.</p>
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="min-h-[48px] rounded-xl bg-[#D8E5F5] font-bold"
        >
          Home
        </button>
      </WorkerShell>
    );
  }

  const shareText = buildMinimizedReferralText(result, activeSession.createdAt);

  const handleConfirmReferralAndDone = async () => {
    await scheduleFollowUpAction('referral');
    clearActiveSessionFromMemory();
    navigate(`${ROUTES.FOLLOW_UP}?tab=referral`);
  };

  return (
    <WorkerShell title="Referral slip" showBottomNav={false}>
      {/* Printable Referral Card matching Wireframe 16 */}
      <div className="rounded-2xl border-2 border-dashed border-[#A54520]/65 bg-white p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#D6CFC2] pb-2.5">
          <div>
            <h2 className="text-base font-bold text-[#1C2433]">Ninaivu referral</h2>
            <p className="text-xs text-[#1C2433]/75">
              {result.studyId} · {formatShortDate(activeSession.createdAt)}
            </p>
          </div>
          <KolamLogoSvg size={36} />
        </div>

        <div className="text-xs space-y-1.5 text-[#1C2433]">
          <div>
            <strong>To:</strong> PHC Medical Officer
          </div>
          <div>
            <strong>Summary:</strong> {result.recommendationEn}
          </div>
          {result.fitnessFlags.length > 0 && (
            <div className="text-[#8C240B] font-semibold">
              Flag: {result.fitnessFlags.map((f) => f.labelEn).join(', ')}
            </div>
          )}
          <div className="space-y-0.5 pt-1">
            <div className="text-[11px] font-semibold text-[#1C2433]/85">
              Total: {result.participantScore}/{result.participantMaxScore}
              {typeof result.productScore === 'number'
                ? ` (Product ${result.productScore}/${result.productMaxScore ?? 82} + Process Index ${result.processIndex ?? 0}/${result.processMaxScore ?? 18})`
                : ''}{' '}
              · Family Risk Score — Higher indicates more reported difficulties:{' '}
              {result.familyScore !== null ? `${result.familyScore}/8` : 'Unavailable / Indeterminate'}
            </div>
            {result.escalatedByFamily && (
              <div className="text-[11px] font-bold text-[#A54520]">
                Escalation applied: Family Risk Score ({result.familyScore}/8) lifted classification one level.
              </div>
            )}
            {result.domainObservations.map((d) => (
              <div key={d.domain}>
                • {d.labelEn}
                {d.domain !== 'family' && typeof d.percentage === 'number' ? ` (${d.percentage}%)` : ''}:{' '}
                <strong className="uppercase">{d.statusLabelEn ?? d.status}</strong>
              </div>
            ))}
          </div>
        </div>

        {qrDataUrl && (
          <div className="flex items-center gap-3 bg-[#F8F4EA] rounded-xl p-2.5 border border-[#D6CFC2]">
            <img
              src={qrDataUrl}
              alt="Offline non-PII referral QR code"
              className="w-24 h-24 rounded bg-white p-1 border border-[#D6CFC2]"
            />
            <div className="text-[11px] text-[#1C2433]/80 leading-snug">
              <strong>Offline QR Code</strong>
              <p>Contains minimized Study ID, traffic-light status &amp; flags only. No name or raw data.</p>
            </div>
          </div>
        )}

        <p className="text-[11px] text-[#1C2433]/70 border-t border-[#D6CFC2] pt-2">
          Ninaivu is a prototype screening aid and does NOT provide a dementia diagnosis. Clinical assessment is required.
        </p>
      </div>

      {/* Offline PDF & Print */}
      <div className="no-print grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => void downloadReferralPdf(activeSession, result)}
          className="min-h-[48px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-sm inline-flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
        >
          <Download className="w-4 h-4" />
          Download PDF
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[48px] rounded-xl bg-white border border-[#D6CFC2] text-[#1C2433] font-bold text-sm inline-flex items-center justify-center gap-1.5"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      {/* Optional Share actions (WhatsApp / SMS / Web Share) */}
      <div className="no-print grid grid-cols-3 gap-2">
        <a
          href={buildWhatsAppShareUrl(shareText)}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] rounded-xl bg-[#D6EBDD] text-[#1C2433] font-bold text-xs flex items-center justify-center border border-[#14545D]/20"
        >
          WhatsApp
        </a>
        <a
          href={buildSmsShareUrl(shareText)}
          className="min-h-[44px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-xs flex items-center justify-center border border-[#1C2433]/20"
        >
          SMS
        </a>
        <button
          type="button"
          onClick={() => void shareReferralViaWebShare(shareText)}
          className="min-h-[44px] rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] text-[#1C2433] font-bold text-xs inline-flex items-center justify-center gap-1"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>
      </div>

      <button
        type="button"
        onClick={() => void handleConfirmReferralAndDone()}
        className="no-print min-h-[50px] rounded-xl bg-[#1C2433] text-white font-bold text-sm"
      >
        Save to Referred List &amp; Done
      </button>
    </WorkerShell>
  );
};
