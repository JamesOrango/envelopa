import { describe, expect, it } from 'vitest';
import {
  defaultExpenseDate,
  formatDate,
  formatMonth,
  isValidISODate,
  monthKeyFor,
  monthKeyOf,
  shiftMonth,
  toISODate,
} from './dates';

describe('toISODate', () => {
  it('formata a data local como AAAA-MM-DD', () => {
    expect(toISODate(new Date(2026, 10, 5))).toBe('2026-11-05');
  });
});

describe('isValidISODate', () => {
  it('aceita uma data válida', () => {
    expect(isValidISODate('2026-02-28')).toBe(true);
  });

  it('aceita 29 de fevereiro em ano bissexto', () => {
    expect(isValidISODate('2028-02-29')).toBe(true);
  });

  it('rejeita dia inexistente no mês', () => {
    expect(isValidISODate('2026-02-30')).toBe(false);
  });

  it('rejeita mês inválido', () => {
    expect(isValidISODate('2026-13-01')).toBe(false);
  });

  it('rejeita formato diferente de AAAA-MM-DD', () => {
    expect(isValidISODate('05/11/2026')).toBe(false);
  });
});

describe('monthKeyOf e monthKeyFor', () => {
  it('extrai o mês de uma data ISO', () => {
    expect(monthKeyOf('2026-11-21')).toBe('2026-11');
  });

  it('obtém o mês de um objeto Date', () => {
    expect(monthKeyFor(new Date(2026, 0, 15))).toBe('2026-01');
  });
});

describe('shiftMonth', () => {
  it('avança para o mês seguinte', () => {
    expect(shiftMonth('2026-11', 1)).toBe('2026-12');
  });

  it('retrocede virando o ano', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });

  it('avança virando o ano', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });

  it('desloca vários meses de uma vez', () => {
    expect(shiftMonth('2026-03', 14)).toBe('2027-05');
  });
});

describe('formatMonth', () => {
  it('escreve o mês por extenso com inicial maiúscula', () => {
    expect(formatMonth('2026-11')).toBe('Novembro de 2026');
  });

  it('preserva a acentuação do nome do mês', () => {
    expect(formatMonth('2026-03')).toBe('Março de 2026');
  });
});

describe('formatDate', () => {
  it('formata a data como DD/MM/AAAA', () => {
    expect(formatDate('2026-11-05')).toBe('05/11/2026');
  });
});

describe('defaultExpenseDate', () => {
  const today = new Date(2026, 10, 21);

  it('sugere a data de hoje quando o mês selecionado é o atual', () => {
    expect(defaultExpenseDate('2026-11', today)).toBe('2026-11-21');
  });

  it('sugere o primeiro dia quando o mês selecionado é outro', () => {
    expect(defaultExpenseDate('2026-09', today)).toBe('2026-09-01');
  });
});
