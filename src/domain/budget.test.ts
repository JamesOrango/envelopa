import { describe, expect, it } from 'vitest';
import { BudgetError, MAX_NAME_LENGTH, addEnvelope, findEnvelope } from './budget';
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
