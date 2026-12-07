import { registerSW } from 'virtual:pwa-register';

export interface SwStatusCallbacks {
  onNeedRefresh: (applyUpdate: () => Promise<void>) => void;
  onOfflineReady: () => void;
}

let registered = false;

export function initServiceWorker(callbacks: SwStatusCallbacks): void {
  if (registered || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  registered = true;

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      callbacks.onNeedRefresh(() => updateSW(true));
    },
    onOfflineReady() {
      callbacks.onOfflineReady();
    },
  });
}
