import { formatBRL } from '../domain/money';
import type { MonthSummary } from '../domain/reports';

interface SummaryCardsProps {
  summary: MonthSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const negative = summary.totalRemaining < 0;

  return (
    <dl className="summary" aria-label="Resumo do mês">
      <div className="summary__card">
        <dt>Orçamento do mês</dt>
        <dd data-testid="summary-budget">{formatBRL(summary.totalBudget)}</dd>
      </div>
      <div className="summary__card">
        <dt>Gasto no mês</dt>
        <dd data-testid="summary-spent">{formatBRL(summary.totalSpent)}</dd>
      </div>
      <div className={`summary__card${negative ? ' summary__card--negative' : ''}`}>
        <dt>Disponível</dt>
        <dd data-testid="summary-remaining">{formatBRL(summary.totalRemaining)}</dd>
      </div>
    </dl>
  );
}
