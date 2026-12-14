import type { MonthPeriodLabel } from '@/src/types/ledger';

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTH_LONG_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAY_LONG_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Formats a Date into local YYYY-MM-DD without UTC conversion,
 * preventing late-night transactions from shifting to another day.
 */
export function formatLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Returns the inclusive YYYY-MM-DD start and end bounds for the local calendar month.
 */
export function getMonthDateRange(date: Date = new Date()): {
  yearMonth: string;
  startDate: string;
  endDate: string;
} {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const month = pad2(monthIndex + 1);
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();

  return {
    yearMonth: `${year}-${month}`,
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${pad2(lastDay)}`,
  };
}

/**
 * Returns true when `date` falls on the final calendar day of its local month.
 */
export function isLastDayOfMonth(date: Date = new Date()): boolean {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return date.getDate() === lastDay;
}

/**
 * Returns the original Daily Ledger month header label based on whether today is month-end.
 */
export function getMonthPeriodLabel(date: Date = new Date()): MonthPeriodLabel {
  return isLastDayOfMonth(date) ? 'MONTH-END SUMMARY' : 'MONTH SO FAR';
}

/**
 * Formats the dashboard date header, e.g. "Monday, December 14".
 */
export function formatDashboardDate(date: Date = new Date()): string {
  const weekday = WEEKDAY_LONG_NAMES[date.getDay()];
  const month = MONTH_LONG_NAMES[date.getMonth()];
  return `${weekday}, ${month} ${date.getDate()}`;
}

/**
 * Formats a stored YYYY-MM-DD date into a readable transaction label, e.g. "14 Dec 2026".
 * Parses date components directly to avoid UTC midnight shift.
 */
export function formatEntryDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_SHORT_NAMES[monthIndex];

  if (!monthName || day < 1 || day > 31) {
    return isoDate;
  }

  return `${day} ${monthName} ${year}`;
}

/**
 * Formats a stored YYYY-MM-DD date into a full readable date, e.g. "December 14, 2026".
 * Parses date components directly to avoid UTC midnight shift.
 */
export function formatEntryDateLong(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_LONG_NAMES[monthIndex];

  if (!monthName || day < 1 || day > 31) {
    return isoDate;
  }

  return `${monthName} ${day}, ${year}`;
}

/**
 * Formats a YYYY-MM-DD date as "Today", "Yesterday", or "Dec 14, 2026" for activity rows.
 */
export function formatActivityDate(isoDate: string, referenceDate: Date = new Date()): string {
  const todayISO = formatLocalDateISO(referenceDate);
  if (isoDate === todayISO) {
    return 'Today';
  }

  const yesterday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1
  );
  if (isoDate === formatLocalDateISO(yesterday)) {
    return 'Yesterday';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_SHORT_NAMES[monthIndex];

  if (!monthName || day < 1 || day > 31) {
    return isoDate;
  }

  return `${monthName} ${day}, ${year}`;
}

/**
 * Formats a Date as "December 2026" for monthly report headers.
 */
export function formatMonthYear(date: Date = new Date()): string {
  return `${MONTH_LONG_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Formats a Date as "Dec 14" for compact card badges.
 */
export function formatShortMonthDay(date: Date = new Date()): string {
  return `${MONTH_SHORT_NAMES[date.getMonth()]} ${date.getDate()}`;
}
