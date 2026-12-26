import { defineConfig } from 'vite';

// Vite serves index.html in dev and bundles src/main.js into dist/ on build.
// base: './' keeps the built game portable (GitHub Pages, sub-folders, file shares).
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5173 },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
