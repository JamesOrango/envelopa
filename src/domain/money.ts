import type { Centavos } from './types';

/**
 * Converte um valor digitado pelo usuário ("1.234,56", "12,5", "12.5", "R$ 10") em centavos.
 * Retorna `null` quando o texto não representa um valor monetário válido e não negativo.
 */
export function parseAmount(input: string): Centavos | null {
  const cleaned = input.replace(/\s/g, '').replace(/^R\$/, '');
  if (cleaned === '') return null;

  let normalized: string;
  if (cleaned.includes(',')) {
    // Formato brasileiro: ponto como separador de milhar e vírgula como decimal.
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // Apenas separadores de milhar: "1.234" -> 1234.
    normalized = cleaned.replace(/\./g, '');
  } else {
    normalized = cleaned;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;

  const [whole, fraction = ''] = normalized.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

/** Formata centavos para preencher um campo de edição, ex.: 60000 -> "600,00". */
export function formatAmountInput(cents: Centavos): string {
  const absolute = Math.abs(Math.round(cents));
  return `${Math.floor(absolute / 100)},${(absolute % 100).toString().padStart(2, '0')}`;
}

/** Formata centavos como moeda brasileira, ex.: 123456 -> "R$ 1.234,56". */
export function formatBRL(cents: Centavos): string {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(Math.round(cents));
  const whole = Math.floor(absolute / 100).toString();
  const fraction = (absolute % 100).toString().padStart(2, '0');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}R$ ${grouped},${fraction}`;
}
