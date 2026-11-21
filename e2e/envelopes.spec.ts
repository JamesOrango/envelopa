import { expect, test } from '@playwright/test';
import { addExpense, createEnvelope } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('cria um envelope e o exibe com o orçamento no resumo do mês', async ({ page }) => {
  await createEnvelope(page, 'Mercado', '600,00');

  const card = page.getByRole('article', { name: 'Mercado' });
  await expect(card).toBeVisible();
  await expect(card).toContainText('R$ 0,00 de R$ 600,00');
  await expect(card.getByText('Dentro do orçamento')).toBeVisible();
  await expect(page.getByTestId('summary-budget')).toHaveText('R$ 600,00');
});

test('impede criar um envelope sem nome', async ({ page }) => {
  await createEnvelope(page, '', '100');

  await expect(page.getByRole('alert')).toHaveText('Informe um nome para o envelope.');
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('altera o orçamento de um envelope existente', async ({ page }) => {
  await createEnvelope(page, 'Transporte', '300');
  const card = page.getByRole('article', { name: 'Transporte' });

  await card.getByRole('button', { name: 'Editar orçamento' }).click();
  await card.getByLabel('Novo orçamento (R$)', { exact: true }).fill('450');
  await card.getByRole('button', { name: 'Salvar' }).click();

  await expect(card).toContainText('R$ 0,00 de R$ 450,00');
  await expect(page.getByTestId('summary-budget')).toHaveText('R$ 450,00');
});

test('exclui um envelope e remove suas despesas do resumo', async ({ page }) => {
  await createEnvelope(page, 'Lazer', '200');
  await addExpense(page, 'Cinema', '50');
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 50,00');

  await page.getByRole('button', { name: 'Excluir envelope Lazer' }).click();

  await expect(page.getByRole('article', { name: 'Lazer' })).toHaveCount(0);
  await expect(page.getByTestId('summary-spent')).toHaveText('R$ 0,00');
  await expect(page.getByText('Nenhuma despesa neste mês.')).toBeVisible();
});
