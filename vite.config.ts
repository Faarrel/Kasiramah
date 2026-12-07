/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { APP_NAME } from './src/config.ts';

export default defineConfig({
  plugins: [
    // The installed app should not pinch or double-tap zoom like a web page; the website keeps zoom for accessibility.
    { name: 'app-viewport', transformIndexHtml: (html) => (process.env.TAURI_ENV_PLATFORM ? html.replace('viewport-fit=cover', 'maximum-scale=1, user-scalable=no, viewport-fit=cover') : html) },
    react(),
    tailwindcss(),
    VitePWA({
      // The Tauri app ships its files inside the installer, so a service worker would only serve stale copies after an update.
      disable: !!process.env.TAURI_ENV_PLATFORM,
      registerType: 'autoUpdate',
      includeAssets: ['logo-64.png', 'apple-touch-icon.png'],
      // The full-size source logo is not needed offline; the resized icons are.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], globIgnores: ['**/Lapakasir Logo.png'], maximumFileSizeToCacheInBytes: 5_000_000 },
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        lang: 'id',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#101010',
        background_color: '#101010',
        icons: [
          { src: 'logo-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'logo-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['src/test/setup.ts'], css: false },
});
