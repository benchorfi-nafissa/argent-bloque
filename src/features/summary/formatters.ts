import { formatDateFr } from '../../app/today';

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
});

export function formatDa(value: number): string {
  return `${numberFormatter.format(value)} DA`;
}

export function formatPercent(rate: number): string {
  return `${percentFormatter.format(rate * 100)} %`;
}

export function formatDays(days: number | null | undefined): string {
  if (days === null || days === undefined) return '—';
  return `${numberFormatter.format(days)} j`;
}

export function formatDate(isoDate?: string): string {
  if (!isoDate) return '—';
  return formatDateFr(isoDate);
}
