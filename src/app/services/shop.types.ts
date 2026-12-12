export interface ShopItem {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt?: string;
  priceBefore?: string;
  priceAfter: string;
  tag?: string;
}

export interface CartLine extends ShopItem {
  qty: number;
}

export type OrderStatus = 'placed' | 'packing' | 'shipped' | 'delivered';

export interface OrderLine extends ShopItem {
  qty: number;
}

export type PayMethod = 'bank';

export interface BankPaymentInput {
  accountHolder: string;
  bankName: string;
  iban: string;
}

export interface BankPaymentRecord {
  payerAccountHolder: string;
  payerBankName: string;
  payerIbanMasked: string;
  paymentReference: string;
  merchantAccountName: string;
  merchantIbanMasked: string;
  currency: string;
  confirmedAt: string;
}

export interface MerchantBankDetails {
  accountName: string;
  bankName: string;
  iban: string;
  bic: string;
  currency: string;
  country: string;
}

export interface StoreOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  payMethod: PayMethod;
  paymentStatus?: 'received' | 'pending';
  totalLabel: string;
  totalCents: number;
  items: OrderLine[];
  userId: string;
  userEmail: string;
  userName: string;
  updatedAt: string;
  bankPayment?: BankPaymentRecord;
}

export function parsePriceCents(label: string): number {
  const cleaned = label.replace(/[^0-9.]/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    return 0;
  }
  return Math.round(value * 100);
}

export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
