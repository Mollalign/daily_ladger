import type { LedgerEntry } from '@/src/types/ledger';

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Formats ledger entries into RFC 4180 CSV text for offline backup and sharing.
 */
export function formatEntriesAsCsv(entries: readonly LedgerEntry[]): string {
  const header = 'Date,Type,Item,Quantity,Unit,Total';
  const rows = entries.map((entry) =>
    [
      escapeCsvCell(entry.date),
      escapeCsvCell(entry.type),
      escapeCsvCell(entry.item),
      String(entry.qty),
      entry.unit.toFixed(2),
      entry.total.toFixed(2),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}
