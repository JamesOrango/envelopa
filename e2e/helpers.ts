import type { Page } from '@playwright/test';

/** Preenche e envia o formulário de novo envelope. */
export async function createEnvelope(page: Page, name: string, budget: string): Promise<void> {
  await page.getByLabel('Nome do envelope', { exact: true }).fill(name);
  await page.getByLabel('Orçamento mensal (R$)', { exact: true }).fill(budget);
  await page.getByRole('button', { name: 'Criar envelope' }).click();
}

/** Preenche e envia o formulário de nova despesa (no envelope selecionado por padrão). */
export async function addExpense(
  page: Page,
  description: string,
  amount: string,
  date?: string,
): Promise<void> {
  await page.getByLabel('Descrição', { exact: true }).fill(description);
  await page.getByLabel('Valor (R$)', { exact: true }).fill(amount);
  if (date) {
    await page.getByLabel('Data', { exact: true }).fill(date);
  }
  await page.getByRole('button', { name: 'Adicionar despesa' }).click();
}

/** Data (AAAA-MM-DD) do dia 15 do mês anterior ao atual. */
export function fifteenthOfPreviousMonth(): string {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth() - 1, 15);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${date.getFullYear()}-${month}-15`;
}
