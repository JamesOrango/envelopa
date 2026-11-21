import type { EnvelopeSummary } from '../domain/reports';
import type { Centavos } from '../domain/types';
import { EnvelopeCard } from './EnvelopeCard';

interface EnvelopeListProps {
  summaries: EnvelopeSummary[];
  onUpdateBudget: (id: string, budget: Centavos) => void;
  onRemove: (id: string) => void;
}

export function EnvelopeList({ summaries, onUpdateBudget, onRemove }: EnvelopeListProps) {
  if (summaries.length === 0) {
    return <p className="empty">Nenhum envelope ainda. Crie o primeiro para começar a organizar seus gastos.</p>;
  }

  return (
    <ul className="envelopes__list" aria-label="Lista de envelopes">
      {summaries.map((summary) => (
        <li key={summary.envelope.id}>
          <EnvelopeCard summary={summary} onUpdateBudget={onUpdateBudget} onRemove={onRemove} />
        </li>
      ))}
    </ul>
  );
}
