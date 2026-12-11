import { expect, test } from '@playwright/test';

test.describe('PHC Medical Officer & Health Worker RBAC end-to-end workflow', () => {
  test('officer creates worker -> worker screens & cannot access /officer -> officer sees record -> deactivation blocks login', async ({
    page,
    context,
  }) => {
    // 1–3. Open Ninaivu -> Select PHC Medical Officer -> First-time real officer setup (zero demo mode)
    await page.goto('/login');
    await page.getByRole('button', { name: /PHC Medical Officer/i }).click();
    await page.getByLabel(/Officer Full Name/i).fill('Dr. Kavitha S');
    await page.getByLabel(/Officer User ID/i).fill('PHC-01');
    await page.getByLabel(/^Password \(min 6 characters\)$/i).fill('Officer@2026');
    await page.getByLabel(/Confirm Password/i).fill('Officer@2026');
    await page.getByRole('button', { name: /Create PHC Officer Account/i }).click();
    await expect(page.getByText('Total Screened')).toBeVisible();

    // 4. Create new Health Worker HW-501
    await page.getByRole('button', { name: /Manage Workers/i }).click();
    await page.getByRole('button', { name: /Add Worker/i }).click();
    await page.getByLabel(/Full name/i).fill('Mala Devi');
    await page.getByLabel(/^Age$/i).fill('36');
    await page.getByLabel(/Worker User ID/i).fill('HW-501');
    await page.getByLabel(/Initial Password/i).fill('Worker@501');
    await page.getByLabel(/Confirm Password/i).fill('Worker@501');
    await page.getByRole('button', { name: /Create Worker/i }).click();
    await expect(page.getByText('Mala Devi', { exact: true })).toBeVisible();
    await expect(page.getByText(/registered successfully/i)).toBeVisible();

    // 5. Officer logs out
    await page.getByRole('button', { name: /Officer account menu/i }).click();
    await page.getByRole('button', { name: /Log out/i }).click();

    // 6–7. Health Worker logs in as HW-501
    await page.getByRole('button', { name: /Health Worker/i }).click();
    await page.getByLabel(/Worker User ID/i).fill('HW-501');
    await page.getByLabel(/^Password$/i).fill('Worker@501');
    await page.getByRole('button', { name: /Log in/i }).click();
    await expect(page.getByRole('button', { name: /New screening/i })).toBeVisible();

    // 14. Worker cannot access officer-only routes via client-side navigation
    await page.evaluate(() => {
      window.history.pushState({}, '', '/officer');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByRole('button', { name: /New screening/i })).toBeVisible();

    // 8–9. Complete a screening as HW-501 (using quick steps through referral)
    await page.getByRole('button', { name: /New screening/i }).click();
    await page.getByRole('button', { name: /Next/i }).click();
    await page.getByLabel(/Participant agrees/i).check();
    await page.getByLabel(/Family member agrees/i).check();
    await page.getByRole('button', { name: /Continue/i }).click();
    await page.getByRole('button', { name: /Next/i }).click();
    await page.getByRole('button', { name: /Mango/i }).click();
    await page.getByRole('button', { name: /Ready/i }).click();
    await page.getByRole('button', { name: 'Finished' }).click();
    await page.getByRole('button', { name: /Start Trial 2/i }).click();
    await page.getByRole('button', { name: /^Next$/i }).last().click();
    await page.getByRole('button', { name: 'Finished' }).click();
    await page.getByRole('button', { name: 'Add ₹20' }).click();
    await page.getByRole('button', { name: 'Add ₹10' }).click();
    await page.locator('button', { hasText: /Next Problem|Finished/ }).last().click();
    for (let i = 0; i < 2; i += 1) {
      await page.getByRole('button', { name: 'Add ₹20' }).click();
      await page.getByRole('button', { name: 'Add ₹20' }).click();
      await page.locator('button', { hasText: /Next Problem|Finished/ }).last().click();
    }
    // Kolam recall -> Delayed market recall
    await page.getByRole('button', { name: 'Finished' }).click();
    await page.getByRole('button', { name: /Recognition Cues/i }).click();
    for (let i = 0; i < 5; i += 1) {
      await page.locator('.grid.grid-cols-3 button').first().click();
    }
    for (let i = 0; i < 8; i += 1) {
      await page.getByRole('button', { name: /Yes \(/i }).click();
    }
    await expect(page.getByText(/\/ 100/)).toBeVisible();
    await page.getByRole('button', { name: /Refer to PHC Doctor/i }).click();
    await page.getByRole('button', { name: /Save to Referred List/i }).click();
    await expect(page.getByRole('button', { name: 'Referred' })).toBeVisible();

    // 10. Worker navigates to Home and logs out directly from Home header menu
    await page.getByRole('button', { name: /Home/i }).click();
    await page.getByRole('button', { name: /Worker account menu/i }).click();
    await page.getByRole('button', { name: /Log out/i }).click();

    // 11–13. Officer logs back in -> verifies counts & screening attribution
    await page.getByRole('button', { name: /PHC Medical Officer/i }).click();
    await page.getByLabel(/Officer User ID/i).fill('PHC-01');
    await page.getByLabel(/^Password$/i).fill('Officer@2026');
    await page.getByRole('button', { name: /Log in/i }).click();

    await expect(page.getByText('Total Screened')).toBeVisible();
    await page.getByRole('button', { name: /Screening Records/i }).click();
    await expect(page.getByRole('button', { name: /NV-0001.*Mala Devi \(HW-501\)/i })).toBeVisible();

    // 15–16. Search & deactivate HW-501 and verify history stays intact & login blocked
    await page.getByRole('button', { name: 'Workers' }).click();
    await page.getByLabel('Search workers').fill('HW-501');
    await page.getByRole('button', { name: /View Details/i }).click();
    await page.getByRole('button', { name: /Deactivate Worker Account/i }).click();
    await expect(page.getByText(/Account HW-501 deactivated/i)).toBeVisible();

    await page.getByRole('button', { name: 'Records' }).click();
    await expect(page.getByRole('button', { name: /NV-0001.*Mala Devi \(HW-501\)/i })).toBeVisible();

    // Log out and confirm HW-501 login is blocked even offline
    await page.getByRole('button', { name: /Officer account menu/i }).click();
    await page.getByRole('button', { name: /Log out/i }).click();

    await context.setOffline(true);
    await page.getByRole('button', { name: /Health Worker/i }).click();
    await page.getByLabel(/Worker User ID/i).fill('HW-501');
    await page.getByLabel(/^Password$/i).fill('Worker@501');
    await page.getByRole('button', { name: /Log in/i }).click();
    await expect(page.getByText(/deactivated/i)).toBeVisible();
  });
});
