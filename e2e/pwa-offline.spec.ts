import { expect, test } from '@playwright/test';

test.describe('Ninaivu PWA manifest, precached Tamil audio, Pongal JPG, and true offline playback', () => {
  test('precaches app shell, Pongal photo, and all 37 Tamil MP3s and works completely offline', async ({
    page,
    context,
    request,
  }) => {
    // 1. Verify manifest & icons
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe('Ninaivu');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    const icon192 = await request.get('/icons/icon-192.png');
    expect(icon192.status()).toBe(200);

    const pongalRes = await request.get('/images/pongal/pongal-scene.jpg');
    expect(pongalRes.status()).toBe(200);

    // 2. Verify audio manifest + all 37 bundled MP3 files
    const audioManifestRes = await request.get('/audio/ta/manifest.json');
    expect(audioManifestRes.status()).toBe(200);
    const audioManifest = (await audioManifestRes.json()) as {
      scripts: Array<{ key: string; path: string }>;
    };
    expect(audioManifest.scripts).toHaveLength(37);

    for (const script of audioManifest.scripts) {
      const mp3Res = await request.get(`/${script.path}`);
      expect(mp3Res.status(), `Expected 200 for /${script.path}`).toBe(200);
      expect(mp3Res.headers()['content-type']).toContain('audio/mpeg');
    }

    // 3. Load app and wait for Workbox Service Worker activation & precaching
    await page.goto('/login');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (reg.installing) {
        await new Promise<void>((resolve) => {
          reg.installing!.addEventListener('statechange', () => {
            if (reg.active) resolve();
          });
        });
      }
    });
    await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    // Verify all 37 MP3s and Pongal JPG are in Cache API
    const { audioCached, pongalCached } = await page.evaluate(async (paths: string[]) => {
      let found = 0;
      for (const p of paths) {
        const hit = await caches.match(`/${p}`, { ignoreSearch: true });
        if (hit && hit.ok) found += 1;
      }
      const pHit = await caches.match('/images/pongal/pongal-scene.jpg', { ignoreSearch: true });
      return { audioCached: found, pongalCached: Boolean(pHit && pHit.ok) };
    }, audioManifest.scripts.map((s) => s.path));
    expect(audioCached).toBe(37);
    expect(pongalCached).toBe(true);

    // 4. Disable network completely (true airplane mode simulation)
    await context.setOffline(true);

    // Reload app completely offline, choose Health Worker, and log in via Demo Login
    await page.reload();
    await page.getByRole('button', { name: /Health Worker/i }).click();
    await page.getByText(/Evaluator Demo Worker Access/i).click();
    await page.getByRole('button', { name: /Fill Demo Credentials/i }).click();
    await page.getByRole('button', { name: /Log in/i }).click();
    await expect(page.getByRole('button', { name: /New screening/i })).toBeVisible();

    // Verify Offline Ready badge is truthfully displayed offline
    await expect(page.getByText(/Offline Ready/i)).toBeVisible();

    // Launch Practice offline and verify audio + Pongal photo load cleanly with zero network
    await page.getByRole('button', { name: 'Practice' }).click();
    await expect(page.getByRole('button', { name: /Play or replay Tamil instruction/i }).first()).toBeVisible();

    const offlineAssetsOk = await page.evaluate(async () => {
      const resp = await fetch('/audio/ta/kolam/s08_kolam_copy.mp3');
      if (!resp.ok) return false;
      const buf = await resp.arrayBuffer();
      const pongalResp = await fetch('/images/pongal/pongal-scene.jpg');
      if (!pongalResp.ok) return false;
      const pongalBuf = await pongalResp.arrayBuffer();
      const tomatoResp = await fetch('/images/produce/tomato.jpg');
      if (!tomatoResp.ok) return false;
      const tomatoBuf = await tomatoResp.arrayBuffer();
      return buf.byteLength > 1024 && pongalBuf.byteLength > 10000 && tomatoBuf.byteLength > 2000;
    });
    expect(offlineAssetsOk).toBe(true);
  });
});
