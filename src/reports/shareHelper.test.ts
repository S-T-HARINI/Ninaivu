import { describe, expect, it } from 'vitest';
import {
  buildMinimizedReferralText,
  buildSmsShareUrl,
  buildWhatsAppShareUrl,
} from './shareHelper';
import { evaluateScreeningSession } from '../engine/assessmentEngine';
import { createNewScreeningSession } from '../session/sessionStateMachine';

describe('Referral share helpers', () => {
  it('formats minimized WhatsApp and SMS share URLs without participant names', () => {
    const session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0105',
        age: 70,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: false,
      },
      isDemo: false,
    });
    const res = evaluateScreeningSession(session);
    const text = buildMinimizedReferralText(res, session.createdAt);

    expect(text).toContain('NV-0105');
    expect(text).toContain('PHC Medical Officer');
    expect(buildWhatsAppShareUrl(text)).toContain('https://wa.me/?text=');
    expect(buildSmsShareUrl(text)).toContain('sms:?body=');
  });
});
