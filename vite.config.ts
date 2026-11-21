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
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}', 'src/vite-env.d.ts'],
      reporter: ['text', 'html', 'lcov'],
      // O build falha se a cobertura ficar abaixo de 80% em qualquer métrica.
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
