import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BuyService } from '../../services/buy.service';
import { OrderService } from '../../services/order.service';
import { formatIbanDisplay, isValidIban, normalizeIban } from '../../services/bank.util';
import {
  MerchantBankDetails,
  formatMoney,
  parsePriceCents,
} from '../../services/shop.types';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.css',
})
export class CheckoutPageComponent {
  private readonly buyService = inject(BuyService);
  private readonly orders = inject(OrderService);
  readonly auth = inject(AuthService);

  readonly lines = this.buyService.checkoutLines;
  readonly totalLabel = this.buyService.checkoutTotalLabel;
  readonly mode = this.buyService.mode;
  readonly paid = this.buyService.paid;
  readonly lastOrder = this.buyService.lastOrder;

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly merchant = signal<MerchantBankDetails | null>(null);
  readonly merchantError = signal<string | null>(null);

  readonly bankHolder = signal('');
  readonly bankName = signal('');
  readonly bankIban = signal('');

  readonly hasItems = computed(() => this.lines().length > 0);

  constructor() {
    void this.loadMerchantBank();
  }

  lineTotal(priceAfter: string, qty: number): string {
    return formatMoney(parsePriceCents(priceAfter) * qty);
  }

  async loadMerchantBank(): Promise<void> {
    if (!this.auth.isLoggedIn()) {
      return;
    }
    try {
      const details = await this.orders.getMerchantBank();
      this.merchant.set(details);
      this.merchantError.set(null);
    } catch {
      this.merchantError.set('Could not load StarStore bank details. Is the API running?');
    }
  }

  formatIban(value: string): void {
    this.bankIban.set(formatIbanDisplay(value.slice(0, 42)));
  }

  submitPay(): void {
    if (!this.auth.isLoggedIn()) {
      this.error.set('Sign in before paying by bank transfer.');
      return;
    }

    if (!this.hasItems()) {
      this.error.set('No items to pay for. Add something to cart or tap Buy again.');
      return;
    }

    const accountHolder = this.bankHolder().trim();
    const bankName = this.bankName().trim();
    const iban = normalizeIban(this.bankIban());

    if (accountHolder.length < 2) {
      this.error.set('Enter the account holder name.');
      return;
    }
    if (bankName.length < 2) {
      this.error.set('Enter your bank name.');
      return;
    }
    if (!isValidIban(iban)) {
      this.error.set('IBAN is invalid. Use a real IBAN checksum (e.g. DE89 3704 0044 0532 0130 00).');
      return;
    }

    this.error.set(null);
    this.submitting.set(true);

    void this.buyService
      .completeBankPayment({ accountHolder, bankName, iban })
      .then((order) => {
        if (!order) {
          this.error.set('Bank payment could not be completed.');
        }
      })
      .catch((err: unknown) => {
        const message =
          typeof err === 'object' &&
          err &&
          'error' in err &&
          typeof (err as { error?: { error?: string } }).error?.error === 'string'
            ? (err as { error: { error: string } }).error.error
            : 'Bank payment failed. Check the API and IBAN, then try again.';
        this.error.set(message);
      })
      .finally(() => {
        this.submitting.set(false);
      });
  }
}
