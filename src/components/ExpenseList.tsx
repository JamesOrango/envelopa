import { formatDate } from '../domain/dates';
import { formatBRL } from '../domain/money';
import type { Envelope, Expense } from '../domain/types';

interface ExpenseListProps {
  expenses: Expense[];
  envelopes: Envelope[];
  onRemove: (id: string) => void;
}

export function ExpenseList({ expenses, envelopes, onRemove }: ExpenseListProps) {
  if (expenses.length === 0) {
    return <p className="empty">Nenhuma despesa neste mês.</p>;
  }

  const envelopeName = (id: string) =>
    envelopes.find((envelope) => envelope.id === id)?.name ?? 'Envelope removido';

  return (
    <table className="expenses" aria-label="Despesas do mês">
      <thead>
        <tr>
          <th scope="col">Data</th>
          <th scope="col">Descrição</th>
          <th scope="col">Envelope</th>
          <th scope="col" className="expenses__amount">
            Valor
          </th>
          <th scope="col">
            <span className="sr-only">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((expense) => (
          <tr key={expense.id}>
            <td>{formatDate(expense.date)}</td>
            <td>{expense.description}</td>
            <td>{envelopeName(expense.envelopeId)}</td>
            <td className="expenses__amount">{formatBRL(expense.amount)}</td>
            <td>
              <button
                type="button"
                className="button button--ghost button--small"
                onClick={() => onRemove(expense.id)}
                aria-label={`Excluir despesa ${expense.description}`}
              >
                Excluir
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
