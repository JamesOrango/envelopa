import { describe, expect, it } from 'vitest';
import {
  BudgetError,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  addEnvelope,
  addExpense,
  findEnvelope,
  removeEnvelope,
  removeExpense,
  updateEnvelope,
} from './budget';
import { emptyBudget } from './types';

describe('addEnvelope', () => {
  it('adiciona um envelope com nome e orçamento', () => {
    const budget = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');

    expect(budget.envelopes).toEqual([{ id: 'env-1', name: 'Mercado', budget: 50000 }]);
  });

  it('gera um identificador quando nenhum é informado', () => {
    const budget = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 });

    expect(budget.envelopes[0].id).not.toBe('');
  });

  it('remove espaços extras do nome', () => {
    const budget = addEnvelope(emptyBudget(), { name: '  Lazer  ', budget: 20000 });

    expect(budget.envelopes[0].name).toBe('Lazer');
  });

  it('mantém os envelopes já existentes', () => {
    const withMercado = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 });
    const budget = addEnvelope(withMercado, { name: 'Lazer', budget: 20000 });

    expect(budget.envelopes.map((envelope) => envelope.name)).toEqual(['Mercado', 'Lazer']);
  });

  it('não altera o orçamento original', () => {
    const original = emptyBudget();

    addEnvelope(original, { name: 'Mercado', budget: 50000 });

    expect(original.envelopes).toHaveLength(0);
  });

  it('rejeita nome vazio', () => {
    expect(() => addEnvelope(emptyBudget(), { name: '   ', budget: 100 })).toThrow(
      'Informe um nome para o envelope.',
    );
  });

  it('rejeita nome maior que o limite', () => {
    const name = 'a'.repeat(MAX_NAME_LENGTH + 1);

    expect(() => addEnvelope(emptyBudget(), { name, budget: 100 })).toThrow(
      `O nome do envelope deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`,
    );
  });

  it('rejeita nome duplicado ignorando maiúsculas e minúsculas', () => {
    const withMercado = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 });

    expect(() => addEnvelope(withMercado, { name: 'mercado', budget: 100 })).toThrow(
      'Já existe um envelope com esse nome.',
    );
  });

  it('rejeita orçamento negativo', () => {
    expect(() => addEnvelope(emptyBudget(), { name: 'Mercado', budget: -1 })).toThrow(
      'O orçamento deve ser um valor maior ou igual a zero.',
    );
  });

  it('rejeita orçamento com fração de centavo', () => {
    expect(() => addEnvelope(emptyBudget(), { name: 'Mercado', budget: 10.5 })).toThrow(BudgetError);
  });

  it('aceita orçamento zero', () => {
    const budget = addEnvelope(emptyBudget(), { name: 'Imprevistos', budget: 0 });

    expect(budget.envelopes[0].budget).toBe(0);
  });
});

describe('findEnvelope', () => {
  it('encontra um envelope pelo identificador', () => {
    const budget = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');

    expect(findEnvelope(budget, 'env-1')?.name).toBe('Mercado');
  });

  it('retorna undefined quando o envelope não existe', () => {
    expect(findEnvelope(emptyBudget(), 'inexistente')).toBeUndefined();
  });
});

describe('updateEnvelope', () => {
  const withMercado = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');
  const budget = addEnvelope(withMercado, { name: 'Lazer', budget: 20000 }, 'env-2');

  it('renomeia o envelope', () => {
    const updated = updateEnvelope(budget, 'env-1', { name: 'Supermercado' });

    expect(findEnvelope(updated, 'env-1')?.name).toBe('Supermercado');
  });

  it('altera o orçamento do envelope', () => {
    const updated = updateEnvelope(budget, 'env-1', { budget: 60000 });

    expect(findEnvelope(updated, 'env-1')?.budget).toBe(60000);
  });

  it('mantém os demais envelopes inalterados', () => {
    const updated = updateEnvelope(budget, 'env-1', { budget: 60000 });

    expect(findEnvelope(updated, 'env-2')).toEqual({ id: 'env-2', name: 'Lazer', budget: 20000 });
  });

  it('permite alterar o orçamento mantendo o próprio nome', () => {
    expect(() => updateEnvelope(budget, 'env-1', { name: 'Mercado', budget: 1 })).not.toThrow();
  });

  it('rejeita renomear para um nome já usado por outro envelope', () => {
    expect(() => updateEnvelope(budget, 'env-1', { name: 'lazer' })).toThrow(
      'Já existe um envelope com esse nome.',
    );
  });

  it('rejeita orçamento negativo', () => {
    expect(() => updateEnvelope(budget, 'env-1', { budget: -5 })).toThrow(
      'O orçamento deve ser um valor maior ou igual a zero.',
    );
  });

  it('falha quando o envelope não existe', () => {
    expect(() => updateEnvelope(budget, 'env-9', { name: 'Outro' })).toThrow('Envelope não encontrado.');
  });
});

describe('removeEnvelope', () => {
  const withMercado = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');
  const budget = addEnvelope(withMercado, { name: 'Lazer', budget: 20000 }, 'env-2');

  it('remove o envelope', () => {
    const result = removeEnvelope(budget, 'env-1');

    expect(result.envelopes.map((envelope) => envelope.id)).toEqual(['env-2']);
  });

  it('falha quando o envelope não existe', () => {
    expect(() => removeEnvelope(budget, 'env-9')).toThrow('Envelope não encontrado.');
  });
});

describe('addExpense', () => {
  const budget = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');
  const input = {
    envelopeId: 'env-1',
    amount: 12000,
    description: 'Compras da semana',
    date: '2026-11-03',
  };

  it('registra uma despesa no envelope', () => {
    const result = addExpense(budget, input, 'exp-1');

    expect(result.expenses).toEqual([{ id: 'exp-1', ...input }]);
  });

  it('remove espaços extras da descrição', () => {
    const result = addExpense(budget, { ...input, description: '  Padaria  ' });

    expect(result.expenses[0].description).toBe('Padaria');
  });

  it('mantém as despesas já registradas', () => {
    const withFirst = addExpense(budget, input, 'exp-1');
    const result = addExpense(withFirst, { ...input, description: 'Padaria' }, 'exp-2');

    expect(result.expenses.map((expense) => expense.id)).toEqual(['exp-1', 'exp-2']);
  });

  it('rejeita envelope inexistente', () => {
    expect(() => addExpense(budget, { ...input, envelopeId: 'env-9' })).toThrow(
      'Selecione um envelope para a despesa.',
    );
  });

  it('rejeita valor zero', () => {
    expect(() => addExpense(budget, { ...input, amount: 0 })).toThrow(
      'O valor da despesa deve ser maior que zero.',
    );
  });

  it('rejeita valor com fração de centavo', () => {
    expect(() => addExpense(budget, { ...input, amount: 10.5 })).toThrow(BudgetError);
  });

  it('rejeita descrição vazia', () => {
    expect(() => addExpense(budget, { ...input, description: ' ' })).toThrow(
      'Informe uma descrição para a despesa.',
    );
  });

  it('rejeita descrição maior que o limite', () => {
    const description = 'a'.repeat(MAX_DESCRIPTION_LENGTH + 1);

    expect(() => addExpense(budget, { ...input, description })).toThrow(
      `A descrição deve ter no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`,
    );
  });

  it('rejeita data inválida', () => {
    expect(() => addExpense(budget, { ...input, date: '2026-02-30' })).toThrow(
      'Informe uma data válida para a despesa.',
    );
  });
});

describe('removeExpense', () => {
  const withEnvelope = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');
  const budget = addExpense(
    withEnvelope,
    { envelopeId: 'env-1', amount: 1000, description: 'Pão', date: '2026-11-01' },
    'exp-1',
  );

  it('remove a despesa', () => {
    expect(removeExpense(budget, 'exp-1').expenses).toHaveLength(0);
  });

  it('falha quando a despesa não existe', () => {
    expect(() => removeExpense(budget, 'exp-9')).toThrow('Despesa não encontrada.');
  });
});

describe('removeEnvelope com despesas registradas', () => {
  const withMercado = addEnvelope(emptyBudget(), { name: 'Mercado', budget: 50000 }, 'env-1');
  const withLazer = addEnvelope(withMercado, { name: 'Lazer', budget: 20000 }, 'env-2');
  const withMercadoExpense = addExpense(
    withLazer,
    { envelopeId: 'env-1', amount: 1000, description: 'Pão', date: '2026-11-01' },
    'exp-1',
  );
  const budget = addExpense(
    withMercadoExpense,
    { envelopeId: 'env-2', amount: 5000, description: 'Cinema', date: '2026-11-02' },
    'exp-2',
  );

  it('remove também as despesas do envelope', () => {
    const result = removeEnvelope(budget, 'env-1');

    expect(result.expenses.some((expense) => expense.envelopeId === 'env-1')).toBe(false);
  });

  it('mantém as despesas dos outros envelopes', () => {
    const result = removeEnvelope(budget, 'env-1');

    expect(result.expenses.map((expense) => expense.id)).toEqual(['exp-2']);
  });
});
