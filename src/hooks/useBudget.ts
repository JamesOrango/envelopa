import { useCallback, useMemo, useRef, useState } from 'react';
import * as operations from '../domain/budget';
import { loadBudget, saveBudget, type KeyValueStorage } from '../domain/storage';
import type { Budget } from '../domain/types';

export interface BudgetActions {
  addEnvelope(input: operations.EnvelopeInput): void;
  updateEnvelope(id: string, changes: Partial<operations.EnvelopeInput>): void;
  removeEnvelope(id: string): void;
  addExpense(input: operations.ExpenseInput): void;
  removeExpense(id: string): void;
}

/**
 * Mantém o orçamento em estado React, aplica as operações do domínio e persiste cada alteração.
 * As operações lançam `BudgetError` de forma síncrona, para que os formulários exibam a mensagem.
 */
export function useBudget(storage: KeyValueStorage): [Budget, BudgetActions] {
  const [budget, setBudget] = useState<Budget>(() => loadBudget(storage));
  const latest = useRef(budget);

  const apply = useCallback(
    (operation: (current: Budget) => Budget) => {
      const next = operation(latest.current);
      latest.current = next;
      saveBudget(storage, next);
      setBudget(next);
    },
    [storage],
  );

  const actions = useMemo<BudgetActions>(
    () => ({
      addEnvelope: (input) => apply((current) => operations.addEnvelope(current, input)),
      updateEnvelope: (id, changes) =>
        apply((current) => operations.updateEnvelope(current, id, changes)),
      removeEnvelope: (id) => apply((current) => operations.removeEnvelope(current, id)),
      addExpense: (input) => apply((current) => operations.addExpense(current, input)),
      removeExpense: (id) => apply((current) => operations.removeExpense(current, id)),
    }),
    [apply],
  );

  return [budget, actions];
}
