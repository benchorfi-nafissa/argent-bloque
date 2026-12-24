import { formatDateFr } from '../app/today';
import type { Summary } from '../domain/types';

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
});

function formatDa(value: number): string {
  return `${numberFormatter.format(value)}\u00A0DA`;
}

function formatPercent(rate: number): string {
  return `${percentFormatter.format(rate * 100)}\u00A0%`;
}

function parcelWord(count: number): string {
  return count > 1 ? 'colis' : 'colis';
}

/**
 * Génère un résumé textuel partageable (WhatsApp / presse-papiers) sans données personnelles.
 */
export function toText(summary: Summary, today: string): string {
  const { global, byCourier } = summary;
  const formattedDate = formatDateFr(today);

  const lines: string[] = [
    `📦 Argent bloqué — rapport du ${formattedDate}`,
    '',
    `Colis livrés : ${global.delivered} · retournés : ${global.returned} (${formatPercent(global.returnRate)})`,
    `Attendu : ${formatDa(global.expectedTotal)} · déjà reçu : ${formatDa(global.receivedTotal)}`,
    '',
    `🔴 Bloqué chez les livreurs : ${formatDa(global.blockedTotal)}`,
  ];

  if (global.lateCount > 0) {
    lines.push(
      `   dont en retard : ${formatDa(global.lateTotal)} (${global.lateCount} ${parcelWord(global.lateCount)})`,
    );
  }

  if (global.shortPaidCount > 0) {
    lines.push(
      `🟠 Reçu en moins que prévu : ${formatDa(Math.abs(global.shortPaidTotal))} (${global.shortPaidCount} ${parcelWord(global.shortPaidCount)})`,
    );
  }

  if (global.returnCostTotal > 0) {
    lines.push(`↩️ Coût des retours : ${formatDa(global.returnCostTotal)}`);
  }

  const courierEntries = Object.entries(byCourier).sort(
    ([, a], [, b]) => b.blockedTotal - a.blockedTotal,
  );

  if (courierEntries.length > 0) {
    const courierSummary = courierEntries
      .map(([name, block]) => `${name} ${formatDa(block.blockedTotal)}`)
      .join(' · ');
    lines.push('', `Par livreur (bloqué) : ${courierSummary}`);
  }

  lines.push('', 'Calculé dans mon navigateur, aucune donnée envoyée.');

  return lines.join('\n');
}
