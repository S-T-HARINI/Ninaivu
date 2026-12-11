import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { AudioPromptBar } from '../components/ui/AudioPromptBar';
import { DRAFT_FAMILY_QUESTIONS } from '../constants/familyQuestions';
import { calculateFamilyRiskSummary } from '../engine/familyScoring';
import { useTamilAudio } from '../audio/useTamilAudio';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { ROUTES } from '../constants/routes';
import type { FamilyAnswerValue } from '../types/assessment';

export const Screen14FamilyQuestions: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { activeSession, saveFamilyQuestionsAndAdvance } = useScreening();
  const { isPlaying, usingDevFallback, autoplayBlocked, play } = useTamilAudio(settings.voiceSpeed);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, FamilyAnswerValue>>({});

  useEffect(() => {
    if (!activeSession) return;
    const noMember = !activeSession.demographics.familyMemberPresent;
    const declinedConsent = activeSession.consent?.familyMemberConsented === false;
    if (noMember || declinedConsent) {
      void saveFamilyQuestionsAndAdvance({
        available: false,
        unavailableReason: declinedConsent ? 'declined' : 'no_family_member',
        answers: [],
        yesCount: 0,
        answeredCount: 0,
        completedAt: Date.now(),
      }).then(() => navigate(ROUTES.RESULTS));
    }
  }, [activeSession, saveFamilyQuestionsAndAdvance, navigate]);

  const currentQ = DRAFT_FAMILY_QUESTIONS[index];

  useEffect(() => {
    if (currentQ) {
      void play(currentQ.audioKey);
    }
  }, [currentQ, play]);

  const handleSelectAnswer = async (val: FamilyAnswerValue) => {
    const nextMap = { ...answers, [currentQ.id]: val };
    setAnswers(nextMap);

    if (index < DRAFT_FAMILY_QUESTIONS.length - 1) {
      setIndex((i) => i + 1);
      return;
    }

    const answerList = DRAFT_FAMILY_QUESTIONS.map((q) => ({
      questionId: q.id,
      answer: nextMap[q.id] ?? 'dont_know',
    }));
    const summary = calculateFamilyRiskSummary(answerList, DRAFT_FAMILY_QUESTIONS);

    if (summary.isUnavailable) {
      await saveFamilyQuestionsAndAdvance({
        available: false,
        unavailableReason: 'all_unknown',
        answers: answerList,
        yesCount: 0,
        answeredCount: 0,
        completedAt: Date.now(),
      });
    } else {
      await saveFamilyQuestionsAndAdvance({
        available: true,
        answers: answerList,
        yesCount: summary.riskScore ?? 0,
        answeredCount: summary.answeredCount,
        completedAt: Date.now(),
      });
    }
    navigate(ROUTES.RESULTS);
  };

  return (
    <WorkerShell
      title={settings.workerLanguage === 'ta' ? 'குடும்பக் கேள்விகள்' : 'Family Questionnaire'}
      subtitle={`Question ${index + 1} of ${DRAFT_FAMILY_QUESTIONS.length} · Informant`}
      headerBg="lavender"
      showBottomNav={false}
    >
      <div className="text-[11px] bg-[#E8DCEE]/65 border border-[#D6CFC2] rounded-xl px-3 py-2 text-[#1C2433] flex items-center justify-between gap-2">
        <span>
          Ninaivu informant questions (Ask out of the person&apos;s hearing where possible).
        </span>
        <button
          type="button"
          onClick={() => void play('s14_intro')}
          className="px-2 py-1 rounded bg-white border border-[#D6CFC2] font-semibold shrink-0"
        >
          Play Intro
        </button>
      </div>

      <AudioPromptBar
        audioKey={currentQ.audioKey}
        isPlaying={isPlaying}
        usingDevFallback={usingDevFallback}
        autoplayBlocked={autoplayBlocked}
        onPlay={() => void play(currentQ.audioKey)}
        customLabel={currentQ.questionTa}
      />

      <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA] p-4">
        <p className="text-base font-bold text-[#1C2433] leading-snug">
          {currentQ.questionEn}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => void handleSelectAnswer('yes')}
          className="min-h-[56px] rounded-2xl bg-[#F7E3AC] hover:bg-[#f2d88e] border border-[#1C2433]/20 text-base font-bold text-[#1C2433]"
        >
          Yes (ஆம் — change noticed)
        </button>

        <button
          type="button"
          onClick={() => void handleSelectAnswer('no')}
          className="min-h-[56px] rounded-2xl bg-[#D6EBDD] hover:bg-[#c5e2cf] border border-[#14545D]/25 text-base font-bold text-[#1C2433]"
        >
          No (இல்லை)
        </button>

        <button
          type="button"
          onClick={() => void handleSelectAnswer('dont_know')}
          className="min-h-[52px] rounded-2xl bg-white hover:bg-[#F8F4EA] border border-[#D6CFC2] text-sm font-semibold text-[#1C2433]"
        >
          Don&apos;t know (தெரியவில்லை)
        </button>

        {currentQ.supportsNotApplicable && (
          <button
            type="button"
            onClick={() => void handleSelectAnswer('not_applicable')}
            className="min-h-[46px] rounded-2xl bg-[#F8F4EA] border border-[#D6CFC2] text-xs font-semibold text-[#1C2433]/80"
          >
            Not applicable (பொருந்தாது)
          </button>
        )}
      </div>

      {/* Progress dots */}
      <div className="mt-auto pt-2 flex items-center justify-between">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#1C2433] disabled:opacity-35 inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2" aria-label={`Question ${index + 1} of 8`}>
          {DRAFT_FAMILY_QUESTIONS.map((q, qIdx) => (
            <span
              key={q.id}
              className={`w-2.5 h-2.5 rounded-full ${
                qIdx <= index ? 'bg-[#1C2433]' : 'bg-[#D6CFC2]'
              }`}
            />
          ))}
        </div>

        <div className="w-14" />
      </div>
    </WorkerShell>
  );
};
