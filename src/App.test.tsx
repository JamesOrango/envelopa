import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { loadBudget, saveBudget } from './domain/storage';
import { MemoryStorage } from './test/memoryStorage';

const TODAY = new Date(2026, 10, 21);

function renderApp(storage = new MemoryStorage()) {
  render(<App storage={storage} now={() => TODAY} />);
  return storage;
}

async function createEnvelope(name: string, budget: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Nome do envelope'), name);
  await user.type(screen.getByLabelText('Orçamento mensal (R$)'), budget);
  await user.click(screen.getByRole('button', { name: 'Criar envelope' }));
}

async function addExpense(description: string, amount: string, date?: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Descrição'), description);
  await user.type(screen.getByLabelText('Valor (R$)'), amount);
  if (date) fireEvent.change(screen.getByLabelText('Data'), { target: { value: date } });
  await user.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
}

describe('App', () => {
  it('começa no mês atual, sem envelopes e com totais zerados', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'Novembro de 2026' })).toBeInTheDocument();
    expect(screen.getByText(/Nenhum envelope ainda/)).toBeInTheDocument();
    expect(screen.getByTestId('summary-budget')).toHaveTextContent('R$ 0,00');
  });

  it('cria um envelope e o inclui no orçamento do mês', async () => {
    renderApp();

    await createEnvelope('Mercado', '600');

    expect(screen.getByRole('article', { name: 'Mercado' })).toBeInTheDocument();
    expect(screen.getByTestId('summary-budget')).toHaveTextContent('R$ 600,00');
  });

  it('registra uma despesa e atualiza o gasto e o disponível', async () => {
    renderApp();
    await createEnvelope('Mercado', '600');

    await addExpense('Feira', '120,50');

    expect(screen.getByTestId('summary-spent')).toHaveTextContent('R$ 120,50');
    expect(screen.getByTestId('summary-remaining')).toHaveTextContent('R$ 479,50');
    expect(within(screen.getByRole('article', { name: 'Mercado' })).getByText('R$ 120,50')).toBeInTheDocument();
  });

  it('lista a despesa registrada no mês', async () => {
    renderApp();
    await createEnvelope('Mercado', '600');

    await addExpense('Feira', '120,50');

    const row = screen.getByRole('row', { name: /Feira/ });
    expect(within(row).getByText('21/11/2026')).toBeInTheDocument();
    expect(within(row).getByText('Mercado')).toBeInTheDocument();
  });

  it('persiste os dados no armazenamento informado', async () => {
    const storage = renderApp();

    await createEnvelope('Mercado', '600');

    expect(loadBudget(storage).envelopes).toEqual([
      expect.objectContaining({ name: 'Mercado', budget: 60000 }),
    ]);
  });

  it('recupera os dados salvos ao iniciar', () => {
    const storage = new MemoryStorage();
    saveBudget(storage, {
      envelopes: [{ id: 'env-1', name: 'Lazer', budget: 20000 }],
      expenses: [],
    });

    renderApp(storage);

    expect(screen.getByRole('article', { name: 'Lazer' })).toBeInTheDocument();
  });

  it('exclui um envelope junto com suas despesas', async () => {
    renderApp();
    await createEnvelope('Mercado', '600');
    await addExpense('Feira', '120,50');

    await userEvent.click(screen.getByRole('button', { name: 'Excluir envelope Mercado' }));

    expect(screen.queryByRole('article', { name: 'Mercado' })).not.toBeInTheDocument();
    expect(screen.getByTestId('summary-spent')).toHaveTextContent('R$ 0,00');
    expect(screen.getByText('Nenhuma despesa neste mês.')).toBeInTheDocument();
  });

  it('exclui uma despesa', async () => {
    renderApp();
    await createEnvelope('Mercado', '600');
    await addExpense('Feira', '120,50');

    await userEvent.click(screen.getByRole('button', { name: 'Excluir despesa Feira' }));

    expect(screen.getByTestId('summary-spent')).toHaveTextContent('R$ 0,00');
  });

  it('altera o orçamento de um envelope', async () => {
    const user = userEvent.setup();
    renderApp();
    await createEnvelope('Mercado', '600');

    await user.click(screen.getByRole('button', { name: 'Editar orçamento' }));
    await user.clear(screen.getByLabelText('Novo orçamento (R$)'));
    await user.type(screen.getByLabelText('Novo orçamento (R$)'), '800');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByTestId('summary-budget')).toHaveTextContent('R$ 800,00');
  });

  it('mostra apenas as despesas do mês selecionado', async () => {
    const user = userEvent.setup();
    renderApp();
    await createEnvelope('Mercado', '600');
    await addExpense('Compra de outubro', '50', '2026-10-15');

    expect(screen.getByText('Nenhuma despesa neste mês.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mês anterior' }));

    expect(screen.getByRole('heading', { name: 'Outubro de 2026' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Compra de outubro/ })).toBeInTheDocument();
    expect(screen.getByTestId('summary-spent')).toHaveTextContent('R$ 50,00');
  });

  it('sugere o primeiro dia do mês ao navegar para outro mês', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));

    expect(screen.getByLabelText('Data')).toHaveValue('2026-10-01');
  });

  it('exibe a mensagem de erro ao criar envelope com nome repetido', async () => {
    renderApp();
    await createEnvelope('Mercado', '600');

    await createEnvelope('mercado', '100');

    expect(screen.getByRole('alert')).toHaveTextContent('Já existe um envelope com esse nome.');
  });
});
