/**
 * Kenyan mobile number handling.
 * Accepts 07XX..., 01XX..., 7XX..., +2547XX..., 2547XX... and returns E.164 (+2547XXXXXXXX).
 * Safaricom, Airtel and Telkom prefixes are all 07x/01x ranges, so we validate shape only.
 */
export const KENYA_COUNTRY_CODE = '254';

export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, '');
  if (!digits) return null;

  let national: string;
  if (digits.startsWith('+254')) {
    national = digits.slice(4);
  } else if (digits.startsWith('254')) {
    national = digits.slice(3);
  } else if (digits.startsWith('0')) {
    national = digits.slice(1);
  } else {
    national = digits;
  }

  // Kenyan mobile numbers are 9 digits after the country code and start with 7 or 1.
  if (!/^[71]\d{8}$/.test(national)) return null;
  return `+${KENYA_COUNTRY_CODE}${national}`;
}

export function isValidKenyanPhone(input: string): boolean {
  return normalizeKenyanPhone(input) !== null;
}

/** Display form: +254 712 345 678 */
export function formatKenyanPhone(e164: string): string {
  const normalized = normalizeKenyanPhone(e164);
  if (!normalized) return e164;
  const n = normalized.slice(4);
  return `+254 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}
