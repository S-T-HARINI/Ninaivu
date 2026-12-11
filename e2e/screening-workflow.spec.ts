import { expect, test } from '@playwright/test';

test.describe('Ninaivu 17-screen cognitive screening workflow', () => {
  test('completes full demo login -> new person -> consent -> fitness -> practice -> tasks -> results -> referral -> follow-up', async ({
    page,
  }) => {
    await page.goto('/login');

    // Screen 1: Select Health Worker and login with demo credentials
    await page.getByRole('button', { name: /Health Worker/i }).click();
    await page.getByText(/Evaluator Demo Worker Access/i).click();
    await page.getByRole('button', { name: /Fill Demo Credentials/i }).click();
    await page.getByRole('button', { name: /Log in/i }).click();

    // Screen 2: Home dashboard
    await expect(page.getByRole('button', { name: /New screening/i })).toBeVisible();
    await page.getByRole('button', { name: /New screening/i }).click();

    // Screen 4: New Person
    await expect(page.getByText(/No participant names/i)).toBeVisible();
    await page.getByRole('button', { name: /Next/i }).click();

    // Screen 5: Consent
    await page.getByLabel(/Participant agrees/i).check();
    await page.getByLabel(/Family member agrees/i).check();
    await page.getByRole('button', { name: /Continue/i }).click();

    // Screen 6: Fitness check
    await page.getByRole('button', { name: /Next/i }).click();

    // Screen 7: Practice
    await page.getByRole('button', { name: /Mango/i }).click();
    await page.getByRole('button', { name: /Ready/i }).click();

    // Screen 8: Kolam copy
    await expect(
      page.getByRole('img', { name: /Reference 3 by 3 sikku kolam pattern/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Finished' }).click();

    // Screen 9: Market list (Trial 1 -> Trial 2 -> Picture talk)
    await page.getByRole('button', { name: /Start Trial 2/i }).click();
    await page.getByRole('button', { name: /^Next$/i }).last().click();

    // Screen 10: Picture talk (no visible countdown timer for participant)
    await expect(page.getByRole('img', { name: /Tamil Pongal scene/i })).toBeVisible();
    await page.getByRole('button', { name: 'Finished' }).click();

    // Screen 11: Shop calculations (3 problems: P1=₹30, P2=₹40, P3=₹40)
    await page.getByRole('button', { name: 'Add ₹20' }).click();
    await page.getByRole('button', { name: 'Add ₹10' }).click();
    await page.locator('button', { hasText: /Next Problem|Next Item|Finished/ }).last().click();
    for (let i = 0; i < 2; i += 1) {
      await page.getByRole('button', { name: 'Add ₹20' }).click();
      await page.getByRole('button', { name: 'Add ₹20' }).click();
      await page.locator('button', { hasText: /Next Problem|Next Item|Finished/ }).last().click();
    }

    // Screen 13: Kolam from memory now runs BEFORE Delayed market recall (no model shown)
    await expect(
      page.getByRole('img', { name: /Reference 3 by 3 sikku kolam pattern/i }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('img', { name: /Draw the kolam from memory/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Finished' }).click();

    // Screen 12: Delayed market recall runs AFTER Kolam from memory (free recall -> 5 recognition cues)
    await page.getByRole('button', { name: /Recognition Cues/i }).click();
    for (let i = 0; i < 5; i += 1) {
      await page.locator('.grid.grid-cols-3 button').first().click();
    }

    // Screen 14: Family questions (8 draft questions)
    for (let i = 0; i < 8; i += 1) {
      await page.getByRole('button', { name: /Yes \(/i }).click();
    }

    // Screen 15: Results dashboard (Red -> ONLY Refer to PHC Doctor clinical button, no Schedule Repeat)
    await expect(page.getByText(/PROTOTYPE — NOT CLINICALLY VALIDATED/i)).toBeVisible();
    await expect(page.getByText(/\/ 100/)).toBeVisible();
    await expect(page.getByText(/Product Score/i)).toBeVisible();
    await expect(page.getByText(/App Process Index/i)).toBeVisible();
    await expect(page.getByText(/Family Risk Score — Higher indicates more reported difficulties/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Schedule Repeat/i })).toHaveCount(0);
    await page.getByRole('button', { name: /Refer to PHC Doctor/i }).click();

    // Screen 16: Referral slip with offline QR code
    await expect(page.getByAltText(/Offline non-PII referral QR code/i)).toBeVisible();
    await page.getByRole('button', { name: /Save to Referred List/i }).click();

    // Screen 17: Follow-up list
    await expect(page.getByRole('button', { name: 'Referred' })).toBeVisible();
  });
});
