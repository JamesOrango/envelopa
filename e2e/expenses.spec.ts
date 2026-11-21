import { expect, test } from '@playwright/test';
import { addExpense, createEnvelope, fifteenthOfPreviousMonth } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('registra uma despesa e atualiza o gasto e o disponível do envelope', async ({ page }) => {
  await createEnvelope(page, 'Mercado', '600');

  await addExpense(page, 'Feira da semana', '120,50');

  const card = page.getByRole('article', { name: 'Mercado' });
  await expect(card).toContainText('R$ 120,50 de R$ 600,00');
  await expect(card).toContainText('Disponível: R$ 479,50');
  await expect(page.getByRole('row', { name: /Feira da semana/ })).toContainText('R$ 120,50');
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 120,50');
  await expect(page.getByTestId('summary-remaining')).toHaveText('R$ 479,50');
});

test('sinaliza o envelope como estourado quando as despesas superam o orçamento', async ({ page }) => {
  await createEnvelope(page, 'Lazer', '100');

  await addExpense(page, 'Show', '150');

  const card = page.getByRole('article', { name: 'Lazer' });
  await expect(card.getByText('Estourado')).toBeVisible();
  await expect(card).toContainText('Excedido em R$ 50,00');
  await expect(page.getByTestId('summary-remaining')).toHaveText('-R$ 50,00');
});

test('exclui uma despesa registrada', async ({ page }) => {
  await createEnvelope(page, 'Mercado', '600');
  await addExpense(page, 'Padaria', '12');
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 12,00');

  await page.getByRole('button', { name: 'Excluir despesa Padaria' }).click();

  await expect(page.getByRole('row', { name: /Padaria/ })).toHaveCount(0);
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 0,00');
});

test('navega entre meses e mostra apenas as despesas do mês selecionado', async ({ page }) => {
  await createEnvelope(page, 'Mercado', '600');
  await addExpense(page, 'Compra antiga', '80', fifteenthOfPreviousMonth());

  await expect(page.getByText('Nenhuma despesa neste mês.')).toBeVisible();
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 0,00');

  await page.getByRole('button', { name: 'Mês anterior' }).click();

  await expect(page.getByRole('row', { name: /Compra antiga/ })).toBeVisible();
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 80,00');
});
