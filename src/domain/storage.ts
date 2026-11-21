import { emptyBudget, type Budget, type Envelope, type Expense } from './types';

export const STORAGE_KEY = 'envelopa:budget';
const STORAGE_VERSION = 1;

/** Subconjunto da API Web Storage usado pela aplicação; permite testar com implementações em memória. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface StoredBudget {
  version: number;
  envelopes: Envelope[];
  expenses: Expense[];
}

function isStoredBudget(value: unknown): value is StoredBudget {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === STORAGE_VERSION &&
    Array.isArray(candidate.envelopes) &&
    Array.isArray(candidate.expenses)
  );
}

/** Carrega o orçamento salvo. Dados ausentes, corrompidos ou indisponíveis resultam em um orçamento vazio. */
export function loadBudget(storage: KeyValueStorage): Budget {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return emptyBudget();

    const parsed: unknown = JSON.parse(raw);
    if (!isStoredBudget(parsed)) return emptyBudget();

    return { envelopes: parsed.envelopes, expenses: parsed.expenses };
  } catch {
    return emptyBudget();
  }
}

/** Salva o orçamento. Falhas de escrita (ex.: cota excedida) não interrompem a aplicação. */
export function saveBudget(storage: KeyValueStorage, budget: Budget): void {
  const stored: StoredBudget = {
    version: STORAGE_VERSION,
    envelopes: budget.envelopes,
    expenses: budget.expenses,
  };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Sem armazenamento disponível a aplicação continua funcionando apenas em memória.
  }
}
