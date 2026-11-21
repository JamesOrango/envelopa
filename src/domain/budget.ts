import type { Budget, Centavos, Envelope, Expense, ISODate } from './types';
import { createId } from './ids';
import { isValidISODate } from './dates';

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

export const MAX_DESCRIPTION_LENGTH = 80;

export interface ExpenseInput {
  envelopeId: string;
  amount: Centavos;
  description: string;
  date: ISODate;
}

/** Registra uma despesa em um envelope. Lança `BudgetError` quando os dados são inválidos. */
export function addExpense(budget: Budget, input: ExpenseInput, id: string = createId()): Budget {
  if (!findEnvelope(budget, input.envelopeId)) {
    throw new BudgetError('Selecione um envelope para a despesa.');
  }
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new BudgetError('O valor da despesa deve ser maior que zero.');
  }

  const description = input.description.trim();
  if (description === '') {
    throw new BudgetError('Informe uma descrição para a despesa.');
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new BudgetError(`A descrição deve ter no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`);
  }
  if (!isValidISODate(input.date)) {
    throw new BudgetError('Informe uma data válida para a despesa.');
  }

  const expense: Expense = {
    id,
    envelopeId: input.envelopeId,
    amount: input.amount,
    description,
    date: input.date,
  };
  return { ...budget, expenses: [...budget.expenses, expense] };
}

/** Remove uma despesa registrada. */
export function removeExpense(budget: Budget, id: string): Budget {
  if (!budget.expenses.some((expense) => expense.id === id)) {
    throw new BudgetError('Despesa não encontrada.');
  }

  return { ...budget, expenses: budget.expenses.filter((expense) => expense.id !== id) };
}
