import type { Budget, Centavos, Envelope } from './types';
import { createId } from './ids';

/** Erro de regra de negócio; a mensagem é adequada para exibição ao usuário. */
export class BudgetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BudgetError';
  }
}

export const MAX_NAME_LENGTH = 40;

export interface EnvelopeInput {
  name: string;
  budget: Centavos;
}

export function findEnvelope(budget: Budget, id: string): Envelope | undefined {
  return budget.envelopes.find((envelope) => envelope.id === id);
}

function assertValidName(budget: Budget, name: string, ignoredId?: string): void {
  if (name === '') {
    throw new BudgetError('Informe um nome para o envelope.');
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new BudgetError(`O nome do envelope deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`);
  }
  const duplicated = budget.envelopes.some(
    (envelope) => envelope.id !== ignoredId && envelope.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicated) {
    throw new BudgetError('Já existe um envelope com esse nome.');
  }
}

function assertValidBudget(value: Centavos): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new BudgetError('O orçamento deve ser um valor maior ou igual a zero.');
  }
}

/** Cria um novo envelope. Lança `BudgetError` quando o nome ou o orçamento são inválidos. */
export function addEnvelope(budget: Budget, input: EnvelopeInput, id: string = createId()): Budget {
  const name = input.name.trim();
  assertValidName(budget, name);
  assertValidBudget(input.budget);

  const envelope: Envelope = { id, name, budget: input.budget };
  return { ...budget, envelopes: [...budget.envelopes, envelope] };
}

/** Altera o nome e/ou o orçamento de um envelope existente. */
export function updateEnvelope(budget: Budget, id: string, changes: Partial<EnvelopeInput>): Budget {
  const current = findEnvelope(budget, id);
  if (!current) {
    throw new BudgetError('Envelope não encontrado.');
  }

  const name = changes.name === undefined ? current.name : changes.name.trim();
  const amount = changes.budget === undefined ? current.budget : changes.budget;
  assertValidName(budget, name, id);
  assertValidBudget(amount);

  const updated: Envelope = { ...current, name, budget: amount };
  return {
    ...budget,
    envelopes: budget.envelopes.map((envelope) => (envelope.id === id ? updated : envelope)),
  };
}

/** Remove um envelope e todas as despesas registradas nele. */
export function removeEnvelope(budget: Budget, id: string): Budget {
  if (!findEnvelope(budget, id)) {
    throw new BudgetError('Envelope não encontrado.');
  }

  return {
    envelopes: budget.envelopes.filter((envelope) => envelope.id !== id),
    expenses: budget.expenses.filter((expense) => expense.envelopeId !== id),
  };
}
