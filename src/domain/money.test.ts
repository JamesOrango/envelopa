import { describe, expect, it } from 'vitest';
import { formatBRL, parseAmount } from './money';

describe('parseAmount', () => {
  it('converte valor com vírgula decimal em centavos', () => {
    expect(parseAmount('12,50')).toBe(1250);
  });

  it('converte valor com ponto decimal em centavos', () => {
    expect(parseAmount('12.5')).toBe(1250);
  });

  it('aceita separador de milhar com ponto e decimal com vírgula', () => {
    expect(parseAmount('1.234,56')).toBe(123456);
  });

  it('aceita apenas separadores de milhar', () => {
    expect(parseAmount('1.234')).toBe(123400);
  });

  it('ignora o prefixo R$ e espaços', () => {
    expect(parseAmount(' R$ 99,90 ')).toBe(9990);
  });

  it('converte valor inteiro sem centavos', () => {
    expect(parseAmount('200')).toBe(20000);
  });

  it('rejeita texto que não é número', () => {
    expect(parseAmount('abc')).toBeNull();
  });

  it('rejeita valor negativo', () => {
    expect(parseAmount('-5')).toBeNull();
  });

  it('rejeita texto vazio', () => {
    expect(parseAmount('   ')).toBeNull();
  });

  it('rejeita mais de duas casas decimais', () => {
    expect(parseAmount('1,234')).toBeNull();
  });
});

describe('formatBRL', () => {
  it('formata centavos como reais', () => {
    expect(formatBRL(1250)).toBe('R$ 12,50');
  });

  it('agrupa milhares com ponto', () => {
    expect(formatBRL(123456789)).toBe('R$ 1.234.567,89');
  });

  it('formata valores negativos com sinal', () => {
    expect(formatBRL(-2000)).toBe('-R$ 20,00');
  });

  it('formata zero', () => {
    expect(formatBRL(0)).toBe('R$ 0,00');
  });

  it('preenche os centavos com zero à esquerda', () => {
    expect(formatBRL(105)).toBe('R$ 1,05');
  });
});
