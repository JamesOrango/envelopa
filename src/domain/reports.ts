import type { Budget, Centavos, Envelope, Expense, MonthKey } from './types';
import { monthKeyOf } from './dates';

export type EnvelopeStatus = 'ok' | 'warning' | 'over';

/** Fração do orçamento a partir da qual o envelope entra em alerta. */
export const WARNING_THRESHOLD = 0.8;

export interface EnvelopeSummary {
  envelope: Envelope;
  spent: Centavos;
  /** Pode ser negativo quando o orçamento foi ultrapassado. */
  remaining: Centavos;
  /** Percentual inteiro; pode ultrapassar 100. */
  percentUsed: number;
  status: EnvelopeStatus;
}

/** Despesas de um mês, das mais recentes para as mais antigas (a última registrada primeiro em caso de empate). */
export function expensesInMonth(budget: Budget, month: MonthKey): Expense[] {
  return [...budget.expenses]
    .reverse()
    .filter((expense) => monthKeyOf(expense.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Total gasto em um envelope em determinado mês. */
export function spentInMonth(budget: Budget, envelopeId: string, month: MonthKey): Centavos {
  return expensesInMonth(budget, month)
    .filter((expense) => expense.envelopeId === envelopeId)
    .reduce((total, expense) => total + expense.amount, 0);
}

/** Percentual (inteiro) do orçamento consumido. */
export function percentUsed(spent: Centavos, budget: Centavos): number {
  if (budget <= 0) return spent > 0 ? 100 : 0;
  return Math.round((spent / budget) * 100);
}

/** Situação do envelope: dentro do orçamento, em alerta ou estourado. */
export function statusFor(spent: Centavos, budget: Centavos): EnvelopeStatus {
  if (spent > budget) return 'over';
  if (budget > 0 && spent >= budget * WARNING_THRESHOLD) return 'warning';
  return 'ok';
}

export function summarizeEnvelope(budget: Budget, envelope: Envelope, month: MonthKey): EnvelopeSummary {
  const spent = spentInMonth(budget, envelope.id, month);
  return {
    envelope,
    spent,
    remaining: envelope.budget - spent,
    percentUsed: percentUsed(spent, envelope.budget),
    status: statusFor(spent, envelope.budget),
  };
}

export interface MonthSummary {
  month: MonthKey;
  totalBudget: Centavos;
  totalSpent: Centavos;
  totalRemaining: Centavos;
  envelopes: EnvelopeSummary[];
}

/** Consolida o mês: totais gerais e o resumo de cada envelope, na ordem de criação. */
export function summarizeMonth(budget: Budget, month: MonthKey): MonthSummary {
  const envelopes = budget.envelopes.map((envelope) => summarizeEnvelope(budget, envelope, month));
  const totalBudget = envelopes.reduce((total, summary) => total + summary.envelope.budget, 0);
  const totalSpent = envelopes.reduce((total, summary) => total + summary.spent, 0);
  return { month, totalBudget, totalSpent, totalRemaining: totalBudget - totalSpent, envelopes };
}
