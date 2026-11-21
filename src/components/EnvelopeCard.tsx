import { useId, useState, type FormEvent } from 'react';
import { formatAmountInput, formatBRL, parseAmount } from '../domain/money';
import type { EnvelopeStatus, EnvelopeSummary } from '../domain/reports';
import type { Centavos } from '../domain/types';

const STATUS_LABELS: Record<EnvelopeStatus, string> = {
  ok: 'Dentro do orçamento',
  warning: 'Atenção',
  over: 'Estourado',
};

interface EnvelopeCardProps {
  summary: EnvelopeSummary;
  /** Altera o orçamento mensal; pode lançar `BudgetError`. */
  onUpdateBudget: (id: string, budget: Centavos) => void;
  onRemove: (id: string) => void;
}

export function EnvelopeCard({ summary, onUpdateBudget, onRemove }: EnvelopeCardProps) {
  const { envelope, spent, remaining, percentUsed, status } = summary;
  const headingId = useId();
  const inputId = `${headingId}-budget`;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const progress = Math.min(percentUsed, 100);

  function startEditing() {
    setDraft(formatAmountInput(envelope.budget));
    setError(null);
    setEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = parseAmount(draft);
    if (amount === null) {
      setError('Informe um orçamento válido, por exemplo 250,00.');
      return;
    }

    try {
      onUpdateBudget(envelope.id, amount);
      setEditing(false);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível alterar o orçamento.');
    }
  }

  return (
    <article className={`envelope envelope--${status}`} aria-labelledby={headingId}>
      <header className="envelope__header">
        <h3 id={headingId} className="envelope__name">
          {envelope.name}
        </h3>
        <span className={`badge badge--${status}`}>{STATUS_LABELS[status]}</span>
      </header>

      <p className="envelope__amounts">
        <strong>{formatBRL(spent)}</strong> de {formatBRL(envelope.budget)}
      </p>

      <div
        className="progress"
        role="progressbar"
        aria-label={`Uso do orçamento de ${envelope.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>

      <p className="envelope__remaining">
        {remaining >= 0 ? `Disponível: ${formatBRL(remaining)}` : `Excedido em ${formatBRL(-remaining)}`}{' '}
        <span>({percentUsed}% usado)</span>
      </p>

      {editing ? (
        <form className="envelope__edit" onSubmit={handleSubmit} noValidate>
          <label htmlFor={inputId}>Novo orçamento (R$)</label>
          <input
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
          />
          {error && (
            <p className="form__error" role="alert">
              {error}
            </p>
          )}
          <div className="envelope__actions">
            <button type="submit" className="button button--primary button--small">
              Salvar
            </button>
            <button
              type="button"
              className="button button--ghost button--small"
              onClick={() => setEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="envelope__actions">
          <button type="button" className="button button--ghost button--small" onClick={startEditing}>
            Editar orçamento
          </button>
          <button
            type="button"
            className="button button--danger button--small"
            onClick={() => onRemove(envelope.id)}
            aria-label={`Excluir envelope ${envelope.name}`}
          >
            Excluir
          </button>
        </div>
      )}
    </article>
  );
}
