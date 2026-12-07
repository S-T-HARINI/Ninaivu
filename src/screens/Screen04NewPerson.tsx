import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WorkerShell } from '../components/ui/WorkerShell';
import { useSettings } from '../context/SettingsContext';
import { useScreening } from '../context/ScreeningContext';
import { listExistingStudyIds } from '../db/sessionRepo';
import { generateStudyId } from '../utils/idGenerator';
import { ROUTES } from '../constants/routes';
import type { KolamHabit, SchoolingLevel, SexOption } from '../types/common';

export const Screen04NewPerson: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useSettings();
  const { startNewScreening } = useScreening();

  const [studyId, setStudyId] = useState('NV-0001');
  const [age, setAge] = useState('68');
  const [sex, setSex] = useState<SexOption>('woman');
  const [schooling, setSchooling] = useState<SchoolingLevel>('none');
  const [kolamHabit, setKolamHabit] = useState<KolamHabit>('daily');
  const [familyPresent, setFamilyPresent] = useState(true);
  const [areaLabel, setAreaLabel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    void listExistingStudyIds(true).then((ids) => {
      setStudyId(generateStudyId(ids));
    });
  }, []);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAge = Number.parseInt(age, 10);
    if (!Number.isFinite(numericAge) || numericAge < 18 || numericAge > 115) {
      setError('Please enter a valid age (18–115).');
      return;
    }
    setError('');
    await startNewScreening({
      studyId,
      age: numericAge,
      sex,
      schooling,
      kolamHabit,
      familyMemberPresent: familyPresent,
      areaLabel: areaLabel.trim() || undefined,
    });
    navigate(ROUTES.CONSENT);
  };

  const pillClass = (active: boolean) =>
    `min-h-[44px] px-3.5 rounded-full border text-sm font-semibold transition-colors ${
      active
        ? 'bg-[#1C2433] text-white border-[#1C2433]'
        : 'bg-white text-[#1C2433] border-[#D6CFC2]'
    }`;

  return (
    <WorkerShell title={t.newPerson.title} headerBg="blue" showBottomNav={false}>
      <form onSubmit={(e) => void handleNext(e)} className="flex flex-col gap-4">
        <div className="rounded-xl bg-[#F8F4EA] border border-[#D6CFC2] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <span className="text-xs text-[#1C2433]/70">{t.newPerson.studyId}</span>
            <div className="text-base font-bold text-[#1C2433]">{studyId}</div>
          </div>
          <span className="text-[11px] font-medium text-[#14545D] max-w-[180px] text-right">
            {t.newPerson.noNameNote}
          </span>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#1C2433]">
          <span>{t.newPerson.age}</span>
          <input
            type="number"
            inputMode="numeric"
            min={18}
            max={115}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="min-h-[48px] rounded-xl border border-[#D6CFC2] px-3.5 text-base font-bold"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#1C2433]">{t.newPerson.sex}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSex('woman')} className={pillClass(sex === 'woman')}>
              {t.newPerson.woman}
            </button>
            <button type="button" onClick={() => setSex('man')} className={pillClass(sex === 'man')}>
              {t.newPerson.man}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#1C2433]">{t.newPerson.schooling}</span>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                ['none', t.newPerson.none],
                ['1-5', t.newPerson.years1to5],
                ['6-10', t.newPerson.years6to10],
                ['10+', t.newPerson.years10plus],
              ] as Array<[SchoolingLevel, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSchooling(val)}
                className={pillClass(schooling === val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#1C2433]">{t.newPerson.drawsKolam}</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['daily', t.newPerson.daily],
                ['sometimes', t.newPerson.sometimes],
                ['rarely', t.newPerson.rarely],
              ] as Array<[KolamHabit, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setKolamHabit(val)}
                className={pillClass(kolamHabit === val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#1C2433]">{t.newPerson.familyPresent}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFamilyPresent(true)}
              className={pillClass(familyPresent)}
            >
              {t.newPerson.yes}
            </button>
            <button
              type="button"
              onClick={() => setFamilyPresent(false)}
              className={pillClass(!familyPresent)}
            >
              {t.newPerson.no}
            </button>
          </div>
          {!familyPresent && (
            <p className="text-xs text-[#1C2433]/70">
              Informant questionnaire (Screen 14) will be skipped and marked unavailable.
            </p>
          )}
        </div>

        <label className="flex flex-col gap-1 text-xs font-semibold text-[#1C2433]/80">
          <span>{t.newPerson.areaLabel}</span>
          <input
            type="text"
            value={areaLabel}
            onChange={(e) => setAreaLabel(e.target.value)}
            placeholder="e.g. Village 02"
            className="min-h-[44px] rounded-xl border border-[#D6CFC2] px-3 text-sm"
          />
        </label>

        {error && <p className="text-xs font-semibold text-[#A54520]">{error}</p>}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.HOME)}
            className="min-h-[50px] px-4 rounded-xl border border-[#D6CFC2] bg-white text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[50px] rounded-xl bg-[#D8E5F5] text-[#1C2433] font-bold text-base inline-flex items-center justify-center gap-1.5 border border-[#1C2433]/20"
          >
            <span>{t.newPerson.next}</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </WorkerShell>
  );
};
