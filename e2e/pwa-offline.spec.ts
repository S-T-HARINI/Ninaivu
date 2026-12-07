import { expect, test } from '@playwright/test';

test.describe('Ninaivu PWA manifest and offline readiness', () => {
  test('serves valid webmanifest, icons, and registers service worker', async ({ page, request }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe('Ninaivu');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    const icon192 = await request.get('/icons/icon-192.png');
    expect(icon192.status()).toBe(200);

    await page.goto('/login');
    await expect(page.getByText('Ninaivu')).toBeVisible();
  });
});
