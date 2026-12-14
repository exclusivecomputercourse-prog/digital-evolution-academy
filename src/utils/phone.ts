/**
 * Normalizes Indonesian phone numbers to plain digits starting with `0`
 * (replaces leading `+62` / `62` / missing-zero `8...` and removes `-`, spaces, etc.).
 */
export function normalizePhoneNumber(raw: string | undefined | null): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('620')) return `0${digits.slice(3)}`;
  if (digits.startsWith('62')) return `0${digits.slice(2)}`;
  if (digits.startsWith('8')) return `0${digits}`;
  return digits;
}
