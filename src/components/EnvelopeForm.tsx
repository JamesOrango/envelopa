import { useState, type FormEvent } from 'react';
import type { EnvelopeInput } from '../domain/budget';
import { parseAmount } from '../domain/money';

interface EnvelopeFormProps {
  /** Cria o envelope; pode lançar `BudgetError`, cuja mensagem é exibida no formulário. */
  onCreate: (input: EnvelopeInput) => void;
}

export function EnvelopeForm({ onCreate }: EnvelopeFormProps) {
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = parseAmount(budget);
    if (amount === null) {
      setError('Informe um orçamento válido, por exemplo 250,00.');
      return;
    }

    try {
      onCreate({ name, budget: amount });
      setName('');
      setBudget('');
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar o envelope.');
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} aria-label="Novo envelope" noValidate>
      <h3 className="form__title">Novo envelope</h3>
      <div className="form__field">
        <label htmlFor="envelope-name">Nome do envelope</label>
        <input
          id="envelope-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: Mercado"
          autoComplete="off"
        />
      </div>
      <div className="form__field">
        <label htmlFor="envelope-budget">Orçamento mensal (R$)</label>
        <input
          id="envelope-budget"
          value={budget}
          onChange={(event) => setBudget(event.target.value)}
          placeholder="Ex.: 600,00"
          inputMode="decimal"
          autoComplete="off"
        />
      </div>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button--primary">
        Criar envelope
      </button>
    </form>
  );
}
