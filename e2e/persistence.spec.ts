import { expect, test } from '@playwright/test';
import { addExpense, createEnvelope } from './helpers';

test('mantém envelopes e despesas após recarregar a página', async ({ page }) => {
  await page.goto('/');
  await createEnvelope(page, 'Mercado', '600');
  await addExpense(page, 'Feira', '120,50');

  await page.reload();

  await expect(page.getByRole('article', { name: 'Mercado' })).toContainText('R$ 120,50 de R$ 600,00');
  await expect(page.getByRole('row', { name: /Feira/ })).toBeVisible();
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 120,50');
});

test('começa vazio em um navegador sem dados salvos', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Envelopa/);
  await expect(page.getByText(/Nenhum envelope ainda/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Adicionar despesa' })).toBeDisabled();
});
