/** ISO 13616 IBAN helpers shared by checkout UI. */

export function normalizeIban(value: string): string {
  return value.replace(/\s+/g, '').toUpperCase();
}

export function formatIbanDisplay(value: string): string {
  return normalizeIban(value)
    .replace(/(.{4})(?=.)/g, '$1 ')
    .trim();
}

export function isValidIban(raw: string): boolean {
  const iban = normalizeIban(raw);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
    return false;
  }

  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let expanded = '';
  for (const char of rearranged) {
    const code = char.charCodeAt(0);
    expanded += code >= 65 ? String(code - 55) : char;
  }

  let remainder = 0;
  for (const digit of expanded) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}
