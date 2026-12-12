import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { OrderService } from './order.service';
import {
  BankPaymentInput,
  ShopItem,
  StoreOrder,
  formatMoney,
  parsePriceCents,
} from './shop.types';

export type { ShopItem as CheckoutItem } from './shop.types';

export type CheckoutMode = 'item' | 'cart';

@Injectable({ providedIn: 'root' })
export class BuyService {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);

  readonly pendingItem = signal<ShopItem | null>(null);
  readonly mode = signal<CheckoutMode>('item');
  readonly paid = signal(false);
  readonly lastOrder = signal<StoreOrder | null>(null);

  readonly checkoutLines = computed(() => {
    if (this.mode() === 'cart') {
      return this.cart.lines();
    }
    const item = this.pendingItem();
    return item ? [{ ...item, qty: 1 }] : [];
  });

  readonly checkoutTotalCents = computed(() =>
    this.checkoutLines().reduce(
      (sum, line) => sum + parsePriceCents(line.priceAfter) * line.qty,
      0,
    ),
  );

  readonly checkoutTotalLabel = computed(() => formatMoney(this.checkoutTotalCents()));

  buy(item: ShopItem, event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    this.paid.set(false);
    this.lastOrder.set(null);
    this.mode.set('item');
    this.pendingItem.set(item);
    this.navigateCheckout();
  }

  checkoutCart(event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    if (this.cart.isEmpty()) {
      void this.router.navigate(['/cart']);
      return;
    }
    this.paid.set(false);
    this.lastOrder.set(null);
    this.mode.set('cart');
    this.pendingItem.set(null);
    this.navigateCheckout();
  }

  private navigateCheckout(): void {
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/pay' } });
      return;
    }
    void this.router.navigate(['/pay']);
  }

  clear(): void {
    this.pendingItem.set(null);
    this.paid.set(false);
    this.lastOrder.set(null);
    this.mode.set('item');
  }

  async completeBankPayment(bankPayment: BankPaymentInput): Promise<StoreOrder | null> {
    const lines = this.checkoutLines();
    const user = this.auth.user();
    if (!lines.length || !user) {
      return null;
    }

    const order = await this.orders.createOrder({
      items: lines,
      bankPayment,
    });

    if (this.mode() === 'cart') {
      this.cart.clear();
    }

    this.lastOrder.set(order);
    this.paid.set(true);
    return order;
  }
}
