import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './schema';
import {
  authenticateWorker,
  changeOwnPassword,
  createWorkerByOfficer,
  ensureDemoAccountsExist,
  resetWorkerPasswordByOfficer,
  setWorkerActiveStatusByOfficer,
  setupFirstRealOfficer,
} from './workerRepo';
import { loadOfficerDashboardData } from './officerRepo';
import { exportEncryptedClinicSyncBundle, importEncryptedClinicSyncBundle } from './clinicSyncService';
import { saveSessionEncrypted } from './sessionRepo';
import { saveFollowUpEncrypted } from './followupRepo';
import { createNewScreeningSession } from '../session/sessionStateMachine';
import { evaluateScreeningSession } from '../engine/assessmentEngine';
import { DEFAULT_PROTOTYPE_SCORING_CONFIG } from '../engine/defaultConfig';
import { DEMO_OFFICER_ID, DEMO_OFFICER_PASSWORD } from '../security/pinAuth';

describe('PHC Officer & Health Worker RBAC, encryption keyring, attribution, and deactivation', () => {
  beforeEach(async () => {
    await db.transaction(
      'rw',
      [
        db.workers,
        db.wrappedKeys,
        db.officerKeyrings,
        db.workerEscrowKeys,
        db.sessions,
        db.followUps,
        db.results,
      ],
      async () => {
        await db.workers.clear();
        await db.wrappedKeys.clear();
        await db.officerKeyrings.clear();
        await db.workerEscrowKeys.clear();
        await db.sessions.clear();
        await db.followUps.clear();
        await db.results.clear();
      },
    );
    await ensureDemoAccountsExist();
  });

  it('prevents self-signup, allows first real officer setup once, and creates worker strictly by officer', async () => {
    const missing = await authenticateWorker('HW-999', 'Pass@123', 'health_worker');
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.reason).toBe('not_found');

    const firstOfficer = await setupFirstRealOfficer({
      officerId: 'PHC-01',
      fullName: 'Dr. Arul',
      password: 'StrongOfficerPassword',
    });
    expect(firstOfficer.ok).toBe(true);

    // Second public officer setup must be blocked
    const secondOfficer = await setupFirstRealOfficer({
      officerId: 'PHC-02',
      fullName: 'Unauthorized',
      password: 'OtherPassword1',
    });
    expect(secondOfficer.ok).toBe(false);

    if (!firstOfficer.ok) return;

    // Non-officer caller cannot register a worker even if passing a key
    const unauthorizedWorkerAdd = await createWorkerByOfficer({
      officerId: 'W-07',
      officerKeyringKey: firstOfficer.officerKeyringKey,
      fullName: 'Sneaky User',
      age: 30,
      workerId: 'HW-ROGUE',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(unauthorizedWorkerAdd.ok).toBe(false);

    // Valid worker creation by PHC Officer
    const created = await createWorkerByOfficer({
      officerId: 'PHC-01',
      officerKeyringKey: firstOfficer.officerKeyringKey,
      fullName: 'Selvi K',
      age: 35,
      workerId: 'HW-101',
      password: 'WorkerPass@1',
      confirmPassword: 'WorkerPass@1',
    });
    expect(created.ok).toBe(true);

    // Worker cannot log into Officer portal
    const workerAsOfficer = await authenticateWorker('HW-101', 'WorkerPass@1', 'phc_officer');
    expect(workerAsOfficer.ok).toBe(false);
    if (!workerAsOfficer.ok) expect(workerAsOfficer.reason).toBe('wrong_role');

    // Officer cannot log into Health Worker portal
    const officerAsWorker = await authenticateWorker(
      'PHC-01',
      'StrongOfficerPassword',
      'health_worker',
    );
    expect(officerAsWorker.ok).toBe(false);
    if (!officerAsWorker.ok) expect(officerAsWorker.reason).toBe('wrong_role');
  }, 15000);

  it('isolates demo records, tracks worker attribution & counts, preserves history on deactivation/password change', async () => {
    const officerSetup = await setupFirstRealOfficer({
      officerId: 'PHC-01',
      fullName: 'Dr. Meenakshi',
      password: 'OfficerPass@1',
    });
    expect(officerSetup.ok).toBe(true);
    if (!officerSetup.ok) return;

    const wRes = await createWorkerByOfficer({
      officerId: 'PHC-01',
      officerKeyringKey: officerSetup.officerKeyringKey,
      fullName: 'Karthika R',
      age: 29,
      workerId: 'HW-105',
      password: 'InitialPass@1',
      confirmPassword: 'InitialPass@1',
    });
    expect(wRes.ok).toBe(true);

    // Log in as HW-105 and create a completed referred screening
    const wLogin = await authenticateWorker('HW-105', 'InitialPass@1', 'health_worker');
    expect(wLogin.ok).toBe(true);
    if (!wLogin.ok) return;

    const session = createNewScreeningSession({
      workerId: 'HW-105',
      demographics: {
        studyId: 'NV-5001',
        age: 72,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
      isPracticeOnly: false,
    });
    session.workerNameSnapshot = 'Karthika R';
    session.state = 'referred';
    session.completedAt = Date.now();
    session.result = evaluateScreeningSession(session, DEFAULT_PROTOTYPE_SCORING_CONFIG);

    await saveSessionEncrypted(wLogin.dek, session);
    await saveFollowUpEncrypted(wLogin.dek, {
      id: `${session.id}_referral`,
      sessionId: session.id,
      studyId: session.studyId,
      workerId: 'HW-105',
      isDemo: false,
      type: 'referral',
      status: 'pending',
      dueDateIso: '2026-12-10',
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      reasonSummaryEn: 'Refer to PHC medical officer',
      reasonSummaryTa: 'பரிந்துரை',
    });

    // Also store a legacy unattributed real record
    const legacySession = createNewScreeningSession({
      workerId: '',
      demographics: {
        studyId: 'NV-OLD-01',
        age: 68,
        sex: 'man',
        schooling: '1-5',
        kolamHabit: 'rarely',
        familyMemberPresent: false,
      },
      isDemo: false,
      isPracticeOnly: false,
    });
    legacySession.state = 'completed';
    legacySession.completedAt = Date.now() - 100_000;
    await saveSessionEncrypted(wLogin.dek, legacySession);

    // Officer reads combined real records (and NOT demo officer O-01!)
    const oLogin = await authenticateWorker('PHC-01', 'OfficerPass@1', 'phc_officer');
    expect(oLogin.ok).toBe(true);
    if (!oLogin.ok) return;

    const dash = await loadOfficerDashboardData('PHC-01', oLogin.officerKeyringKey ?? null);
    expect(dash.totalScreened).toBe(2);
    expect(dash.uniqueParticipantCount).toBe(2);
    expect(dash.totalReferred).toBe(1);
    expect(dash.activeWorkers).toBe(1);
    expect(dash.workerStats['HW-105']?.completedCount).toBe(1);
    expect(dash.workerStats['HW-105']?.referredCount).toBe(1);
    const legacyItem = dash.records.find((r) => r.studyId === 'NV-OLD-01');
    expect(legacyItem?.isLegacyUnassigned).toBe(true);
    expect(legacyItem?.workerLabel).toBe('Legacy / Unassigned');

    // Demo officer O-01 must NOT see real PHC-01 workers or NV-5001
    const demoOfficer = await authenticateWorker(
      DEMO_OFFICER_ID,
      DEMO_OFFICER_PASSWORD,
      'phc_officer',
    );
    expect(demoOfficer.ok).toBe(true);
    if (demoOfficer.ok) {
      const demoDash = await loadOfficerDashboardData(
        DEMO_OFFICER_ID,
        demoOfficer.officerKeyringKey ?? null,
      );
      expect(demoDash.records.some((r) => r.studyId === 'NV-5001')).toBe(false);
    }

    // Worker changes own password -> can still decrypt NV-5001
    const changed = await changeOwnPassword(
      'HW-105',
      'InitialPass@1',
      'NewWorkerPass@2',
      'NewWorkerPass@2',
    );
    expect(changed.ok).toBe(true);

    // Officer resets worker password -> still preserves access
    const resetRes = await resetWorkerPasswordByOfficer(
      'PHC-01',
      oLogin.officerKeyringKey!,
      'HW-105',
      'OfficerReset@3',
      'OfficerReset@3',
    );
    expect(resetRes.ok).toBe(true);

    // Deactivate worker -> login blocked, records preserved
    await setWorkerActiveStatusByOfficer('PHC-01', 'HW-105', false);
    const deactivatedLogin = await authenticateWorker('HW-105', 'OfficerReset@3', 'health_worker');
    expect(deactivatedLogin.ok).toBe(false);
    if (!deactivatedLogin.ok) expect(deactivatedLogin.reason).toBe('deactivated');

    const dashAfterDeactivate = await loadOfficerDashboardData(
      'PHC-01',
      oLogin.officerKeyringKey ?? null,
    );
    expect(dashAfterDeactivate.activeWorkers).toBe(0);
    expect(dashAfterDeactivate.totalScreened).toBe(2);
    expect(dashAfterDeactivate.records.some((r) => r.studyId === 'NV-5001')).toBe(true);
  }, 15000);

  it('decrypts real historical W-07 sessions in Real Officer dashboard and supports encrypted browser sync export/import', async () => {
    const w07Login = await authenticateWorker('W-07', '1234', 'health_worker');
    expect(w07Login.ok).toBe(true);
    if (!w07Login.ok) return;

    const legacyW07Session = createNewScreeningSession({
      workerId: 'W-07',
      demographics: {
        studyId: 'NV-0001',
        age: 70,
        sex: 'woman',
        schooling: 'none',
        kolamHabit: 'daily',
        familyMemberPresent: true,
      },
      isDemo: false,
      isPracticeOnly: false,
    });
    legacyW07Session.state = 'completed';
    legacyW07Session.completedAt = Date.now();
    legacyW07Session.result = evaluateScreeningSession(
      legacyW07Session,
      DEFAULT_PROTOTYPE_SCORING_CONFIG,
    );
    await saveSessionEncrypted(w07Login.dek, legacyW07Session);

    const officerSetup = await setupFirstRealOfficer({
      officerId: 'PHC-99',
      fullName: 'Dr. Anand',
      password: 'SyncPassword@1',
    });
    expect(officerSetup.ok).toBe(true);
    if (!officerSetup.ok) return;

    const dash = await loadOfficerDashboardData('PHC-99', officerSetup.officerKeyringKey);
    expect(dash.workers.some((w) => w.workerId === 'W-07')).toBe(true);
    const nv1 = dash.records.find((r) => r.studyId === 'NV-0001');
    expect(nv1?.decryptionUnavailable).toBe(false);
    expect(nv1?.totalScore100).toBeDefined();

    // Export clinic sync bundle, wipe DB + localStorage, then restore and verify login + records
    const bundle = await exportEncryptedClinicSyncBundle('SyncPass@2026');
    const jsonText = JSON.stringify(bundle);
    localStorage.clear();
    await db.transaction(
      'rw',
      [db.workers, db.wrappedKeys, db.officerKeyrings, db.workerEscrowKeys, db.sessions, db.results, db.followUps],
      async () => {
        await db.workers.clear();
        await db.wrappedKeys.clear();
        await db.officerKeyrings.clear();
        await db.workerEscrowKeys.clear();
        await db.sessions.clear();
        await db.results.clear();
        await db.followUps.clear();
      },
    );

    const restored = await importEncryptedClinicSyncBundle(jsonText, 'SyncPass@2026');
    expect(restored.sessions).toBeGreaterThanOrEqual(1);

    const restoredOfficer = await authenticateWorker('PHC-99', 'SyncPassword@1', 'phc_officer');
    expect(restoredOfficer.ok).toBe(true);
    if (restoredOfficer.ok) {
      const restoredDash = await loadOfficerDashboardData(
        'PHC-99',
        restoredOfficer.officerKeyringKey ?? null,
      );
      expect(restoredDash.records.some((r) => r.studyId === 'NV-0001' && r.totalScore100 !== undefined)).toBe(
        true,
      );
    }
  }, 15000);
});
