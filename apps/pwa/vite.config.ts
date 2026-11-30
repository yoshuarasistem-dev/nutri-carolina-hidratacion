import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@nutri-carolina/video-engine-90s': path.resolve(
        __dirname,
        '../../packages/video-engine-90s/src/index.ts',
      ),
    },
  },
  server: {
    port: 5173,
  },
});
