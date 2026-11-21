import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BudgetError } from '../domain/budget';
import type { EnvelopeSummary } from '../domain/reports';
import { EnvelopeCard } from './EnvelopeCard';

const mercado: EnvelopeSummary = {
  envelope: { id: 'env-1', name: 'Mercado', budget: 60000 },
  spent: 12000,
  remaining: 48000,
  percentUsed: 20,
  status: 'ok',
};

function renderCard(summary = mercado, props: Partial<Parameters<typeof EnvelopeCard>[0]> = {}) {
  const onUpdateBudget = vi.fn();
  const onRemove = vi.fn();
  render(<EnvelopeCard summary={summary} onUpdateBudget={onUpdateBudget} onRemove={onRemove} {...props} />);
  return { onUpdateBudget, onRemove };
}

describe('EnvelopeCard', () => {
  it('exibe o nome, o gasto e o orçamento do envelope', () => {
    renderCard();

    const card = screen.getByRole('article', { name: 'Mercado' });
    expect(within(card).getByText('R$ 120,00')).toBeInTheDocument();
    expect(within(card).getByText('de R$ 600,00', { exact: false })).toBeInTheDocument();
  });

  it('exibe o valor disponível e o percentual usado', () => {
    renderCard();

    expect(screen.getByText('Disponível: R$ 480,00', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('(20% usado)')).toBeInTheDocument();
  });

  it('indica quanto foi excedido quando o orçamento estourou', () => {
    renderCard({ ...mercado, spent: 70000, remaining: -10000, percentUsed: 117, status: 'over' });

    expect(screen.getByText('Excedido em R$ 100,00', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('Estourado')).toBeInTheDocument();
  });

  it('limita a barra de progresso a 100%', () => {
    renderCard({ ...mercado, spent: 70000, remaining: -10000, percentUsed: 117, status: 'over' });

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('exibe o rótulo de atenção quando o orçamento está quase no fim', () => {
    renderCard({ ...mercado, spent: 50000, remaining: 10000, percentUsed: 83, status: 'warning' });

    expect(screen.getByText('Atenção')).toBeInTheDocument();
  });

  it('solicita a exclusão do envelope', async () => {
    const { onRemove } = renderCard();

    await userEvent.click(screen.getByRole('button', { name: 'Excluir envelope Mercado' }));

    expect(onRemove).toHaveBeenCalledWith('env-1');
  });

  it('salva um novo orçamento em centavos', async () => {
    const user = userEvent.setup();
    const { onUpdateBudget } = renderCard();

    await user.click(screen.getByRole('button', { name: 'Editar orçamento' }));
    const input = screen.getByLabelText('Novo orçamento (R$)');
    expect(input).toHaveValue('600,00');
    await user.clear(input);
    await user.type(input, '800');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onUpdateBudget).toHaveBeenCalledWith('env-1', 80000);
    expect(screen.queryByLabelText('Novo orçamento (R$)')).not.toBeInTheDocument();
  });

  it('cancela a edição sem alterar o orçamento', async () => {
    const user = userEvent.setup();
    const { onUpdateBudget } = renderCard();

    await user.click(screen.getByRole('button', { name: 'Editar orçamento' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onUpdateBudget).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Editar orçamento' })).toBeInTheDocument();
  });

  it('exibe erro quando o novo orçamento é inválido', async () => {
    const user = userEvent.setup();
    const { onUpdateBudget } = renderCard();

    await user.click(screen.getByRole('button', { name: 'Editar orçamento' }));
    await user.clear(screen.getByLabelText('Novo orçamento (R$)'));
    await user.type(screen.getByLabelText('Novo orçamento (R$)'), 'xyz');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Informe um orçamento válido, por exemplo 250,00.');
    expect(onUpdateBudget).not.toHaveBeenCalled();
  });

  it('exibe a mensagem de erro do domínio ao salvar', async () => {
    const user = userEvent.setup();
    renderCard(mercado, {
      onUpdateBudget: () => {
        throw new BudgetError('Envelope não encontrado.');
      },
    });

    await user.click(screen.getByRole('button', { name: 'Editar orçamento' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Envelope não encontrado.');
  });
});
