/** Valores monetários são representados em centavos (inteiros) para evitar erros de ponto flutuante. */
export type Centavos = number;

/** Chave de mês no formato AAAA-MM. */
export type MonthKey = string;

/** Data no formato ISO AAAA-MM-DD. */
export type ISODate = string;

export interface Envelope {
  id: string;
  name: string;
  /** Orçamento mensal do envelope, em centavos. */
  budget: Centavos;
}

export interface Expense {
  id: string;
  envelopeId: string;
  /** Valor da despesa, em centavos. */
  amount: Centavos;
  description: string;
  date: ISODate;
}

/** Estado completo do orçamento do usuário. */
export interface Budget {
  envelopes: Envelope[];
  expenses: Expense[];
}

export function emptyBudget(): Budget {
  return { envelopes: [], expenses: [] };
}
