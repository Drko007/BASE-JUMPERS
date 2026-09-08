import { describe, expect, it } from 'vitest';
import { formatKenyanPhone, isValidKenyanPhone, normalizeKenyanPhone } from './phone';

describe('normalizeKenyanPhone', () => {
  it('normalises the common Kenyan input formats to E.164', () => {
    expect(normalizeKenyanPhone('0712345678')).toBe('+254712345678');
    expect(normalizeKenyanPhone('0112345678')).toBe('+254112345678');
    expect(normalizeKenyanPhone('712345678')).toBe('+254712345678');
    expect(normalizeKenyanPhone('254712345678')).toBe('+254712345678');
    expect(normalizeKenyanPhone('+254 712 345 678')).toBe('+254712345678');
    expect(normalizeKenyanPhone('0712-345-678')).toBe('+254712345678');
  });
  it('rejects malformed numbers', () => {
    expect(normalizeKenyanPhone('')).toBeNull();
    expect(normalizeKenyanPhone('071234567')).toBeNull();
    expect(normalizeKenyanPhone('0812345678')).toBeNull();
    expect(normalizeKenyanPhone('+14155551234')).toBeNull();
    expect(isValidKenyanPhone('abc')).toBe(false);
  });
});

describe('formatKenyanPhone', () => {
  it('groups digits for display', () => {
    expect(formatKenyanPhone('+254712345678')).toBe('+254 712 345 678');
  });
});
