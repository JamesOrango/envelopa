import { useState, type FormEvent } from 'react';
import type { ExpenseInput } from '../domain/budget';
import { parseAmount } from '../domain/money';
import type { Envelope, ISODate } from '../domain/types';

interface ExpenseFormProps {
  envelopes: Envelope[];
  /** Data pré-selecionada para a despesa. */
  defaultDate: ISODate;
  /** Registra a despesa; pode lançar `BudgetError`, cuja mensagem é exibida no formulário. */
  onCreate: (input: ExpenseInput) => void;
}

export function ExpenseForm({ envelopes, defaultDate, onCreate }: ExpenseFormProps) {
  const [envelopeId, setEnvelopeId] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [error, setError] = useState<string | null>(null);

  const disabled = envelopes.length === 0;
  // Mantém a seleção válida mesmo quando o envelope escolhido deixa de existir.
  const selectedId = envelopes.some((envelope) => envelope.id === envelopeId)
    ? envelopeId
    : (envelopes[0]?.id ?? '');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cents = parseAmount(amount);
    if (cents === null) {
      setError('Informe um valor válido, por exemplo 49,90.');
      return;
    }

    try {
      onCreate({ envelopeId: selectedId, amount: cents, description, date });
      setDescription('');
      setAmount('');
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível registrar a despesa.');
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} aria-label="Nova despesa" noValidate>
      <h3 className="form__title">Nova despesa</h3>
      <div className="form__field">
        <label htmlFor="expense-envelope">Envelope da despesa</label>
        <select
          id="expense-envelope"
          value={selectedId}
          onChange={(event) => setEnvelopeId(event.target.value)}
          disabled={disabled}
        >
          {envelopes.map((envelope) => (
            <option key={envelope.id} value={envelope.id}>
              {envelope.name}
            </option>
          ))}
        </select>
      </div>
      <div className="form__field">
        <label htmlFor="expense-description">Descrição</label>
        <input
          id="expense-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Ex.: Feira da semana"
          autoComplete="off"
          disabled={disabled}
        />
      </div>
      <div className="form__field">
        <label htmlFor="expense-amount">Valor (R$)</label>
        <input
          id="expense-amount"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Ex.: 49,90"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
        />
      </div>
      <div className="form__field">
        <label htmlFor="expense-date">Data</label>
        <input
          id="expense-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          disabled={disabled}
        />
      </div>
      {disabled && <p className="form__hint">Crie um envelope para registrar despesas.</p>}
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button--primary" disabled={disabled}>
        Adicionar despesa
      </button>
    </form>
  );
}
