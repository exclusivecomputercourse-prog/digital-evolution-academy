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

/**
 * Converts an Indonesian phone number to WhatsApp `62...` international digits.
 * Returns an empty string if the input has fewer than 8 digits.
 */
export function toWhatsAppDigits(raw: string | undefined | null): string {
  const normalized = normalizePhoneNumber(raw);
  if (normalized.length < 8) return '';
  if (normalized.startsWith('0')) return `62${normalized.slice(1)}`;
  if (normalized.startsWith('62')) return normalized;
  return `62${normalized}`;
}

/**
 * Builds a free Click-to-Chat WhatsApp deep link (`https://wa.me/...`).
 */
export function buildWhatsAppChatUrl(
  rawPhone: string | undefined | null,
  message?: string
): string | null {
  const digits = toWhatsAppDigits(rawPhone);
  if (!digits) return null;
  const trimmed = message?.trim();
  if (!trimmed) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmed)}`;
}

export interface WaTemplateVariables {
  studentName: string;
  parentName?: string;
  studentCode?: string;
  batch?: string;
  level?: number;
  validity?: string;
  pendingPayment?: string;
}

/**
 * Substitutes `{studentName}`, `{parentName}`, etc. into a WhatsApp template.
 */
export function interpolateWaTemplate(
  template: string,
  vars: WaTemplateVariables
): string {
  const replacements: Record<string, string> = {
    '{studentName}': vars.studentName.trim() || 'Student',
    '{parentName}': vars.parentName?.trim() || 'Parent/Guardian',
    '{studentCode}': vars.studentCode?.trim() || '-',
    '{batch}': vars.batch?.trim() || '-',
    '{level}': vars.level !== undefined ? `Level ${vars.level}` : '-',
    '{validity}': vars.validity?.trim() || '-',
    '{pendingPayment}': vars.pendingPayment?.trim() || 'None',
  };
  return Object.entries(replacements).reduce(
    (acc, [token, value]) => acc.split(token).join(value),
    template
  );
}
