# Ninaivu PWA & Offline Verification Checklist

- [x] Web App Manifest (`dist/manifest.webmanifest`) with `name`, `short_name: "Ninaivu"`, `display: "standalone"`, `theme_color: "#1C2433"`, `background_color: "#F8F4EA"`, `192×192`, `512×512`, and `512×512` maskable icons.
- [x] Workbox Service Worker (`vite-plugin-pwa`, `registerType: "prompt"`) precaching JS, CSS, HTML, SVG/PNG illustrations, and bundled local `Inter` + `Noto Sans Tamil` fonts.
- [x] Service worker updates defer reloading during an active screening session (`WorkerShell` guard).
- [x] Truthful offline readiness indicator (`src/pwa/offlineStatus.ts`) checks controlling SW + Cache API + audio manifest availability.
- [x] Sensitive participant responses are stored exclusively in encrypted IndexedDB — never in the Service Worker cache.
- [x] Offline PDF referral (`jsPDF`) and minimized QR code (`qrcode`) generation require zero network access.
