import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MonthNavigator } from './MonthNavigator';

describe('MonthNavigator', () => {
  it('exibe o mês selecionado por extenso', () => {
    render(<MonthNavigator month="2026-11" onChange={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Novembro de 2026' })).toBeInTheDocument();
  });

  it('avança para o próximo mês', async () => {
    const onChange = vi.fn();
    render(<MonthNavigator month="2026-12" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));

    expect(onChange).toHaveBeenCalledWith('2027-01');
  });

  it('volta para o mês anterior', async () => {
    const onChange = vi.fn();
    render(<MonthNavigator month="2026-01" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));

    expect(onChange).toHaveBeenCalledWith('2025-12');
  });
});
