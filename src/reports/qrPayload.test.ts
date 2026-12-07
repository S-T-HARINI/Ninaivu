import { describe, expect, it } from 'vitest';
import { buildMinimizedQrPayload, serializeQrPayload } from './qrPayload';
import { generateOfflineQrSvg } from './qrGenerator';
import type { ScreeningResult } from '../types/scoring';

describe('Offline QR payload minimization and generation', () => {
  const sampleResult: ScreeningResult = {
    studyId: 'NV-0042',
    scoringVersion: 'v0.1.0-prototype-unvalidated',
    isPrototypeUnvalidated: true,
    participantScore: 22,
    participantMaxScore: 38,
    completedMaxScore: 38,
    familyScore: 2,
    familyMaxScore: 8,
    trafficLight: 'red',
    recommendationEn: 'Refer to PHC Medical Officer',
    recommendationTa: 'பரிந்துரை',
    nextActionCode: 'refer_phc',
    upgradedFromAmberByFamily: true,
    urgentConfusionTriggered: false,
    interpretWithCare: true,
    fitnessFlags: [
      { code: 'hearing_limitation', labelEn: 'Uses hearing aid', labelTa: 'கேட்கும் கருவி', severity: 'caution' },
    ],
    missingTasks: [],
    domainObservations: [],
    explainableNotesEn: [],
    explainableNotesTa: [],
    computedAt: Date.now(),
  };

  it('builds a compact minimized QR payload with no PII or raw assessment data', () => {
    const payload = buildMinimizedQrPayload(sampleResult, Date.UTC(2026, 11, 6));
    const serialized = serializeQrPayload(payload);
    expect(serialized.length).toBeLessThan(220);
    expect(payload).toEqual({
      app: 'ninaivu',
      proto: true,
      id: 'NV-0042',
      date: '2026-12-06',
      tl: 'red',
      ps: '22/38',
      fs: '2/8',
      flags: ['hearing_limitation'],
      ver: 'v0.1.0-prototype-unvalidated',
    });
  });

  it('generates offline SVG QR markup locally', async () => {
    const payload = serializeQrPayload(buildMinimizedQrPayload(sampleResult, Date.now()));
    const svg = await generateOfflineQrSvg(payload);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});
