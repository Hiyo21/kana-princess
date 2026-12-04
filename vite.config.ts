import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function githubPagesFallback(): Plugin {
  return {
    name: 'github-pages-404',
    apply: 'build',
    closeBundle() {
      copyFileSync(resolve('dist/index.html'), resolve('dist/404.html'));
    },
  };
}

const pagesBase = '/kana-princess/';

export default defineConfig({
  base: pagesBase,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png', 'fonts/*', 'audio/*'],
      manifest: {
        name: '가나 공주',
        short_name: '가나공주',
        description: '히라가나와 가타카나를 익히는 공주 짝맞추기',
        lang: 'ko',
        dir: 'ltr',
        id: pagesBase,
        start_url: pagesBase,
        scope: pagesBase,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffe8f4',
        theme_color: '#ff8fb8',
        categories: ['games', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,png,ico,json,txt,webmanifest}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/kana-princess\/audio\//],
      },
    }),
    githubPagesFallback(),
  ],
  server: { host: '127.0.0.1', port: 43123, strictPort: true },
  preview: { host: '127.0.0.1', port: 43124, strictPort: true },
});
