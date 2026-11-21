import { describe, expect, it } from 'vitest';
import {
  expensesInMonth,
  percentUsed,
  spentInMonth,
  statusFor,
  summarizeEnvelope,
  summarizeMonth,
} from './reports';
import { emptyBudget, type Budget } from './types';

const mercado = { id: 'env-1', name: 'Mercado', budget: 50000 };
const lazer = { id: 'env-2', name: 'Lazer', budget: 20000 };

const budget: Budget = {
  envelopes: [mercado, lazer],
  expenses: [
    { id: 'exp-1', envelopeId: 'env-1', amount: 12000, description: 'Feira', date: '2026-11-03' },
    { id: 'exp-2', envelopeId: 'env-1', amount: 8000, description: 'Padaria', date: '2026-11-10' },
    { id: 'exp-3', envelopeId: 'env-2', amount: 25000, description: 'Show', date: '2026-11-15' },
    { id: 'exp-4', envelopeId: 'env-1', amount: 30000, description: 'Compra do mês', date: '2026-10-28' },
    { id: 'exp-5', envelopeId: 'env-2', amount: 1000, description: 'Café', date: '2026-11-15' },
  ],
};

describe('expensesInMonth', () => {
  it('retorna apenas as despesas do mês', () => {
    const ids = expensesInMonth(budget, '2026-10').map((expense) => expense.id);

    expect(ids).toEqual(['exp-4']);
  });

  it('ordena das mais recentes para as mais antigas, com a última registrada primeiro em caso de empate', () => {
    const ids = expensesInMonth(budget, '2026-11').map((expense) => expense.id);

    expect(ids).toEqual(['exp-5', 'exp-3', 'exp-2', 'exp-1']);
  });

  it('retorna lista vazia para um mês sem despesas', () => {
    expect(expensesInMonth(budget, '2026-09')).toEqual([]);
  });
});

describe('spentInMonth', () => {
  it('soma apenas as despesas do envelope no mês', () => {
    expect(spentInMonth(budget, 'env-1', '2026-11')).toBe(20000);
  });

  it('retorna zero para envelope sem despesas no mês', () => {
    expect(spentInMonth(budget, 'env-2', '2026-10')).toBe(0);
  });
});

describe('percentUsed', () => {
  it('calcula o percentual arredondado do orçamento consumido', () => {
    expect(percentUsed(20000, 50000)).toBe(40);
  });

  it('pode ultrapassar 100% quando o orçamento é excedido', () => {
    expect(percentUsed(25000, 20000)).toBe(125);
  });

  it('retorna zero sem orçamento e sem gasto', () => {
    expect(percentUsed(0, 0)).toBe(0);
  });

  it('retorna 100 quando há gasto sem orçamento definido', () => {
    expect(percentUsed(500, 0)).toBe(100);
  });
});

describe('statusFor', () => {
  it('indica ok abaixo do limite de alerta', () => {
    expect(statusFor(20000, 50000)).toBe('ok');
  });

  it('indica alerta a partir de 80% do orçamento', () => {
    expect(statusFor(40000, 50000)).toBe('warning');
  });

  it('indica estourado quando o gasto supera o orçamento', () => {
    expect(statusFor(25000, 20000)).toBe('over');
  });

  it('indica ok sem orçamento e sem gasto', () => {
    expect(statusFor(0, 0)).toBe('ok');
  });
});

describe('summarizeEnvelope', () => {
  it('calcula gasto, restante, percentual e situação do mês', () => {
    expect(summarizeEnvelope(budget, mercado, '2026-11')).toEqual({
      envelope: mercado,
      spent: 20000,
      remaining: 30000,
      percentUsed: 40,
      status: 'ok',
    });
  });

  it('apresenta restante negativo quando o orçamento foi ultrapassado', () => {
    const summary = summarizeEnvelope(budget, lazer, '2026-11');

    expect(summary).toMatchObject({ spent: 26000, remaining: -6000, status: 'over' });
  });
});

describe('summarizeMonth', () => {
  it('consolida os totais do mês', () => {
    expect(summarizeMonth(budget, '2026-11')).toMatchObject({
      month: '2026-11',
      totalBudget: 70000,
      totalSpent: 46000,
      totalRemaining: 24000,
    });
  });

  it('inclui o resumo de todos os envelopes na ordem de criação', () => {
    const names = summarizeMonth(budget, '2026-11').envelopes.map((summary) => summary.envelope.name);

    expect(names).toEqual(['Mercado', 'Lazer']);
  });

  it('considera apenas as despesas do mês informado', () => {
    expect(summarizeMonth(budget, '2026-10').totalSpent).toBe(30000);
  });

  it('retorna totais zerados sem envelopes', () => {
    expect(summarizeMonth(emptyBudget(), '2026-11')).toEqual({
      month: '2026-11',
      totalBudget: 0,
      totalSpent: 0,
      totalRemaining: 0,
      envelopes: [],
    });
  });
});
