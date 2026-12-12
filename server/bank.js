/** StarStore merchant receiving account (demo bank rails). */
export const MERCHANT_BANK = {
  accountName: 'StarStore Commerce LLC',
  bankName: 'Star National Bank',
  iban: 'DE89370400440532013000',
  bic: 'STARNL2A',
  currency: 'USD',
  country: 'DE',
};

export function normalizeIban(value) {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

export function formatIbanDisplay(value) {
  return normalizeIban(value).replace(/(.{4})(?=.)/g, '$1 ');
}

/** ISO 13616 IBAN checksum (mod 97). */
export function isValidIban(raw) {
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

export function maskIban(raw) {
  const iban = normalizeIban(raw);
  if (iban.length < 8) {
    return '****';
  }
  return `${iban.slice(0, 4)} **** **** ${iban.slice(-4)}`;
}

export function buildPaymentReference(orderId) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const clean = String(orderId).replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return `SS-${clean}-${stamp}`;
}

export function validateBankPayment(input) {
  const accountHolder = String(input?.accountHolder ?? '').trim();
  const bankName = String(input?.bankName ?? '').trim();
  const iban = normalizeIban(input?.iban);

  if (accountHolder.length < 2) {
    const error = new Error('Account holder name is required.');
    error.status = 400;
    throw error;
  }
  if (bankName.length < 2) {
    const error = new Error('Bank name is required.');
    error.status = 400;
    throw error;
  }
  if (!isValidIban(iban)) {
    const error = new Error('IBAN is invalid. Check the number and try again.');
    error.status = 400;
    throw error;
  }

  return {
    accountHolder,
    bankName,
    iban,
    ibanMasked: maskIban(iban),
  };
}
