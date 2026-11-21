import { useMemo, useState } from 'react';
import { EnvelopeForm } from './components/EnvelopeForm';
import { EnvelopeList } from './components/EnvelopeList';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { MonthNavigator } from './components/MonthNavigator';
import { SummaryCards } from './components/SummaryCards';
import { defaultExpenseDate, monthKeyFor } from './domain/dates';
import { expensesInMonth, summarizeMonth } from './domain/reports';
import type { KeyValueStorage } from './domain/storage';
import { useBudget } from './hooks/useBudget';

interface AppProps {
  /** Onde os dados são persistidos (padrão: localStorage do navegador). */
  storage?: KeyValueStorage;
  /** Relógio da aplicação; injetável para tornar os testes determinísticos. */
  now?: () => Date;
}

export function App({ storage = window.localStorage, now = () => new Date() }: AppProps) {
  const [budget, actions] = useBudget(storage);
  const [month, setMonth] = useState(() => monthKeyFor(now()));
  const summary = useMemo(() => summarizeMonth(budget, month), [budget, month]);
  const expenses = useMemo(() => expensesInMonth(budget, month), [budget, month]);

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1 className="app__title">Envelopa</h1>
          <p className="app__tagline">Controle de gastos por envelopes</p>
        </div>
        <MonthNavigator month={month} onChange={setMonth} />
      </header>

      <main className="app__main">
        <SummaryCards summary={summary} />

        <div className="app__columns">
          <section className="column" aria-labelledby="envelopes-title">
            <h2 id="envelopes-title">Envelopes</h2>
            <EnvelopeForm onCreate={actions.addEnvelope} />
            <EnvelopeList
              summaries={summary.envelopes}
              onUpdateBudget={(id, value) => actions.updateEnvelope(id, { budget: value })}
              onRemove={actions.removeEnvelope}
            />
          </section>

          <section className="column" aria-labelledby="expenses-title">
            <h2 id="expenses-title">Despesas</h2>
            <ExpenseForm
              key={month}
              envelopes={budget.envelopes}
              defaultDate={defaultExpenseDate(month, now())}
              onCreate={actions.addExpense}
            />
            <ExpenseList expenses={expenses} envelopes={budget.envelopes} onRemove={actions.removeExpense} />
          </section>
        </div>
      </main>

      <footer className="app__footer">Seus dados ficam salvos apenas neste navegador.</footer>
    </div>
  );
}
