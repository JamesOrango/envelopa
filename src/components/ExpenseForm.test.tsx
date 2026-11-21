import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BudgetError } from '../domain/budget';
import { ExpenseForm } from './ExpenseForm';

const envelopes = [
  { id: 'env-1', name: 'Mercado', budget: 50000 },
  { id: 'env-2', name: 'Lazer', budget: 20000 },
];

async function fillAndSubmit(description: string, amount: string) {
  const user = userEvent.setup();
  if (description) await user.type(screen.getByLabelText('Descrição'), description);
  if (amount) await user.type(screen.getByLabelText('Valor (R$)'), amount);
  await user.click(screen.getByRole('button', { name: 'Adicionar despesa' }));
}

describe('ExpenseForm', () => {
  it('desabilita o formulário quando não há envelopes', () => {
    render(<ExpenseForm envelopes={[]} defaultDate="2026-11-21" onCreate={() => {}} />);

    expect(screen.getByRole('button', { name: 'Adicionar despesa' })).toBeDisabled();
    expect(screen.getByText('Crie um envelope para registrar despesas.')).toBeInTheDocument();
  });

  it('usa a data sugerida por padrão', () => {
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={() => {}} />);

    expect(screen.getByLabelText('Data')).toHaveValue('2026-11-21');
  });

  it('seleciona o primeiro envelope por padrão', () => {
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={() => {}} />);

    expect(screen.getByLabelText('Envelope da despesa')).toHaveValue('env-1');
  });

  it('envia a despesa com o envelope escolhido, o valor em centavos e a data', async () => {
    const onCreate = vi.fn();
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={onCreate} />);

    await userEvent.selectOptions(screen.getByLabelText('Envelope da despesa'), 'Lazer');
    await fillAndSubmit('Cinema', '45,90');

    expect(onCreate).toHaveBeenCalledWith({
      envelopeId: 'env-2',
      amount: 4590,
      description: 'Cinema',
      date: '2026-11-21',
    });
  });

  it('limpa descrição e valor após registrar, mantendo a data', async () => {
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={() => {}} />);

    await fillAndSubmit('Cinema', '45,90');

    expect(screen.getByLabelText('Descrição')).toHaveValue('');
    expect(screen.getByLabelText('Valor (R$)')).toHaveValue('');
    expect(screen.getByLabelText('Data')).toHaveValue('2026-11-21');
  });

  it('exibe erro quando o valor é inválido', async () => {
    const onCreate = vi.fn();
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={onCreate} />);

    await fillAndSubmit('Cinema', 'muito');

    expect(screen.getByRole('alert')).toHaveTextContent('Informe um valor válido, por exemplo 49,90.');
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('exibe a mensagem de erro do domínio', async () => {
    const onCreate = vi.fn(() => {
      throw new BudgetError('Informe uma descrição para a despesa.');
    });
    render(<ExpenseForm envelopes={envelopes} defaultDate="2026-11-21" onCreate={onCreate} />);

    await fillAndSubmit('', '10');

    expect(screen.getByRole('alert')).toHaveTextContent('Informe uma descrição para a despesa.');
  });
});
