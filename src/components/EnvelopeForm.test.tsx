import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BudgetError } from '../domain/budget';
import { EnvelopeForm } from './EnvelopeForm';

async function fillAndSubmit(name: string, budget: string) {
  const user = userEvent.setup();
  if (name) await user.type(screen.getByLabelText('Nome do envelope'), name);
  if (budget) await user.type(screen.getByLabelText('Orçamento mensal (R$)'), budget);
  await user.click(screen.getByRole('button', { name: 'Criar envelope' }));
}

describe('EnvelopeForm', () => {
  it('não exibe erro antes de qualquer interação', () => {
    render(<EnvelopeForm onCreate={() => {}} />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('envia o nome e o orçamento convertido em centavos', async () => {
    const onCreate = vi.fn();
    render(<EnvelopeForm onCreate={onCreate} />);

    await fillAndSubmit('Mercado', '600,00');

    expect(onCreate).toHaveBeenCalledWith({ name: 'Mercado', budget: 60000 });
  });

  it('limpa os campos após criar o envelope', async () => {
    render(<EnvelopeForm onCreate={() => {}} />);

    await fillAndSubmit('Mercado', '600,00');

    expect(screen.getByLabelText('Nome do envelope')).toHaveValue('');
    expect(screen.getByLabelText('Orçamento mensal (R$)')).toHaveValue('');
  });

  it('exibe erro quando o orçamento não é um valor válido', async () => {
    const onCreate = vi.fn();
    render(<EnvelopeForm onCreate={onCreate} />);

    await fillAndSubmit('Mercado', 'abc');

    expect(screen.getByRole('alert')).toHaveTextContent('Informe um orçamento válido, por exemplo 250,00.');
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('exibe a mensagem de erro do domínio e preserva os campos', async () => {
    const onCreate = vi.fn(() => {
      throw new BudgetError('Já existe um envelope com esse nome.');
    });
    render(<EnvelopeForm onCreate={onCreate} />);

    await fillAndSubmit('Mercado', '600');

    expect(screen.getByRole('alert')).toHaveTextContent('Já existe um envelope com esse nome.');
    expect(screen.getByLabelText('Nome do envelope')).toHaveValue('Mercado');
  });

  it('remove a mensagem de erro após um envio bem-sucedido', async () => {
    const onCreate = vi.fn();
    render(<EnvelopeForm onCreate={onCreate} />);
    await fillAndSubmit('Mercado', 'abc');

    const user = userEvent.setup();
    await user.clear(screen.getByLabelText('Orçamento mensal (R$)'));
    await user.type(screen.getByLabelText('Orçamento mensal (R$)'), '600');
    await user.click(screen.getByRole('button', { name: 'Criar envelope' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
