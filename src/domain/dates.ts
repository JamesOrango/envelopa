import type { ISODate, MonthKey } from './types';

const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

function pad2(value: number): string {
  return value.toString().padStart(2, '0');
}

/** Formata uma data (no fuso local) como AAAA-MM-DD. */
export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Verifica se o texto é uma data real no formato AAAA-MM-DD (rejeita, por exemplo, 30/02). */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

/** Extrai a chave de mês (AAAA-MM) de uma data ISO. */
export function monthKeyOf(date: ISODate): MonthKey {
  return date.slice(0, 7);
}

/** Chave de mês de um objeto Date. */
export function monthKeyFor(date: Date): MonthKey {
  return monthKeyOf(toISODate(date));
}

/** Desloca uma chave de mês em `delta` meses (negativo para voltar no tempo). */
export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const [year, monthNumber] = month.split('-').map(Number);
  const index = year * 12 + (monthNumber - 1) + delta;
  return `${Math.floor(index / 12)}-${pad2((index % 12) + 1)}`;
}

/** Nome do mês por extenso, ex.: "2026-11" -> "Novembro de 2026". */
export function formatMonth(month: MonthKey): string {
  const [year, monthNumber] = month.split('-').map(Number);
  const name = MONTH_NAMES[monthNumber - 1];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} de ${year}`;
}

/** Formata uma data ISO como DD/MM/AAAA. */
export function formatDate(date: ISODate): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Data sugerida para uma nova despesa: hoje, quando o mês selecionado é o atual;
 * caso contrário, o primeiro dia do mês selecionado.
 */
export function defaultExpenseDate(month: MonthKey, today: Date): ISODate {
  const todayISO = toISODate(today);
  return monthKeyOf(todayISO) === month ? todayISO : `${month}-01`;
}
