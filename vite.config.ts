import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
        'audio/ta/**/*.json',
        'audio/ta/**/*.wav',
        'audio/ta/**/*.mp3',
        'audio/ta/**/*.ogg',
      ],
      manifest: {
        name: 'Ninaivu — நினைவு Cognitive Screen',
        short_name: 'Ninaivu',
        description:
          'Literacy-free Tamil voice-guided cognitive screening PWA built on kolam and everyday tasks.',
        theme_color: '#1C2433',
        background_color: '#F8F4EA',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        lang: 'ta-IN',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,woff,json,wav,mp3,ogg}'],
        navigateFallback: '/index.html',
        // Never cache sensitive participant responses or dynamic API paths
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
