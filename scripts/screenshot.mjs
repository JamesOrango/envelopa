// Gera docs/screenshot.png a partir do build de produção (execute `npm run build` antes).
// Uso: node scripts/screenshot.mjs
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const PORT = 4175;
const today = new Date();
const dateOfDay = (day) =>
  `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const sampleBudget = {
  version: 1,
  envelopes: [
    { id: 'e1', name: 'Mercado', budget: 60000 },
    { id: 'e2', name: 'Transporte', budget: 25000 },
    { id: 'e3', name: 'Lazer', budget: 15000 },
    { id: 'e4', name: 'Saúde', budget: 20000 },
  ],
  expenses: [
    { id: 'x1', envelopeId: 'e1', amount: 23890, description: 'Compra do mês', date: dateOfDay(2) },
    { id: 'x2', envelopeId: 'e2', amount: 21200, description: 'Recarga do bilhete', date: dateOfDay(3) },
    { id: 'x3', envelopeId: 'e1', amount: 17340, description: 'Feira da semana', date: dateOfDay(9) },
    { id: 'x4', envelopeId: 'e3', amount: 18000, description: 'Show no fim de semana', date: dateOfDay(14) },
    { id: 'x5', envelopeId: 'e4', amount: 4500, description: 'Farmácia', date: dateOfDay(16) },
  ],
};

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'silent' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, locale: 'pt-BR' });
  await page.addInitScript((data) => {
    localStorage.setItem('envelopa:budget', JSON.stringify(data));
  }, sampleBudget);
  await page.goto(`http://localhost:${PORT}/`);
  await page.getByRole('article', { name: 'Mercado' }).waitFor();

  await mkdir('docs', { recursive: true });
  await page.screenshot({ path: 'docs/screenshot.png', fullPage: true });
  console.log('docs/screenshot.png gerado');
} finally {
  await browser.close();
  await server.close();
}
