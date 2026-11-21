import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// BASE_PATH permite publicar a aplicação em um subcaminho (ex.: /envelopa/ no GitHub Pages).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
