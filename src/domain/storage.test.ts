import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '../test/memoryStorage';
import { STORAGE_KEY, loadBudget, saveBudget, type KeyValueStorage } from './storage';
import { emptyBudget, type Budget } from './types';

const sample: Budget = {
  envelopes: [{ id: 'env-1', name: 'Mercado', budget: 50000 }],
  expenses: [{ id: 'exp-1', envelopeId: 'env-1', amount: 1200, description: 'Pão', date: '2026-11-01' }],
};

describe('loadBudget', () => {
  it('retorna orçamento vazio quando não há dados salvos', () => {
    expect(loadBudget(new MemoryStorage())).toEqual(emptyBudget());
  });

  it('recupera o orçamento salvo anteriormente', () => {
    const storage = new MemoryStorage();
    saveBudget(storage, sample);

    expect(loadBudget(storage)).toEqual(sample);
  });

  it('ignora conteúdo que não é JSON válido', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{conteúdo corrompido');

    expect(loadBudget(storage)).toEqual(emptyBudget());
  });

  it.each(['42', 'null', '"texto"'])('ignora JSON que não representa um objeto (%s)', (raw) => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, raw);

    expect(loadBudget(storage)).toEqual(emptyBudget());
  });

  it('ignora dados com formato inesperado', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, envelopes: 'nada', expenses: [] }));

    expect(loadBudget(storage)).toEqual(emptyBudget());
  });

  it('ignora dados de uma versão desconhecida', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, envelopes: [], expenses: [] }));

    expect(loadBudget(storage)).toEqual(emptyBudget());
  });

  it('retorna orçamento vazio quando a leitura falha', () => {
    const failing: KeyValueStorage = {
      getItem() {
        throw new Error('armazenamento indisponível');
      },
      setItem() {},
    };

    expect(loadBudget(failing)).toEqual(emptyBudget());
  });
});

describe('saveBudget', () => {
  it('grava os dados sob a chave da aplicação', () => {
    const storage = new MemoryStorage();

    saveBudget(storage, sample);

    expect(storage.getItem(STORAGE_KEY)).toContain('"Mercado"');
  });

  it('não propaga falhas de escrita', () => {
    const failing: KeyValueStorage = {
      getItem: () => null,
      setItem() {
        throw new Error('cota excedida');
      },
    };

    expect(() => saveBudget(failing, sample)).not.toThrow();
  });
});
