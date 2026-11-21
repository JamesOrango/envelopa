import { formatMonth, shiftMonth } from '../domain/dates';
import type { MonthKey } from '../domain/types';

interface MonthNavigatorProps {
  month: MonthKey;
  onChange: (month: MonthKey) => void;
}

export function MonthNavigator({ month, onChange }: MonthNavigatorProps) {
  return (
    <nav className="month-nav" aria-label="Navegação entre meses">
      <button
        type="button"
        className="month-nav__button"
        onClick={() => onChange(shiftMonth(month, -1))}
        aria-label="Mês anterior"
      >
        ‹
      </button>
      <h2 className="month-nav__label">{formatMonth(month)}</h2>
      <button
        type="button"
        className="month-nav__button"
        onClick={() => onChange(shiftMonth(month, 1))}
        aria-label="Próximo mês"
      >
        ›
      </button>
    </nav>
  );
}
