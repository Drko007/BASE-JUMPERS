/** Kenya-specific formatting helpers. All dates are rendered in Africa/Nairobi. */

export const NAIROBI_TZ = 'Africa/Nairobi';
const LOCALE = 'en-KE';

const kesFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'KES',
  currencyDisplay: 'code',
  maximumFractionDigits: 0,
});

/** Format an amount in Kenyan shillings, e.g. 1500 -> "KES 1,500". */
export function formatKES(amount: number): string {
  // Intl inserts a non-breaking space after the code; normalise for predictable rendering/tests.
  return kesFormatter.format(amount).replace(/\u00a0/g, ' ');
}

/** Format a date-only or ISO string, e.g. "14 Jun 2026". */
export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: NAIROBI_TZ,
  }).format(date);
}

/** Format a date with time, e.g. "14 Jun 2026, 10:30". */
export function formatDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: NAIROBI_TZ,
  }).format(date);
}

/** Human-friendly relative time for review timestamps. */
export function formatRelative(value: string | Date, now: Date = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }
  return formatDate(date);
}

/** Capitalise a status slug for display: "in-progress" -> "In progress". */
export function humanizeStatus(status: string): string {
  const spaced = status.replace(/[-_]/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
