import { describe, expect, it } from 'vitest';
import { formatDate, formatKES, formatRelative, humanizeStatus } from './format';

describe('formatKES', () => {
  it('formats whole shillings with thousands separators', () => {
    expect(formatKES(1500)).toBe('KES 1,500');
    expect(formatKES(1234567)).toBe('KES 1,234,567');
  });
  it('rounds to whole shillings', () => {
    expect(formatKES(999.6)).toBe('KES 1,000');
  });
});

describe('formatDate', () => {
  it('renders in Nairobi time', () => {
    expect(formatDate('2026-06-14')).toBe('14 Jun 2026');
  });
  it('returns empty string for invalid input', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});

describe('formatRelative', () => {
  const now = new Date('2026-06-20T12:00:00Z');
  it('handles today and yesterday', () => {
    expect(formatRelative('2026-06-20T08:00:00Z', now)).toBe('Today');
    expect(formatRelative('2026-06-19T08:00:00Z', now)).toBe('Yesterday');
  });
  it('handles days, weeks and months', () => {
    expect(formatRelative('2026-06-17T08:00:00Z', now)).toBe('3 days ago');
    expect(formatRelative('2026-06-06T08:00:00Z', now)).toBe('2 weeks ago');
    expect(formatRelative('2026-04-01T08:00:00Z', now)).toBe('2 months ago');
  });
});

describe('humanizeStatus', () => {
  it('capitalises and de-hyphenates', () => {
    expect(humanizeStatus('in-progress')).toBe('In progress');
    expect(humanizeStatus('pending')).toBe('Pending');
  });
});
