import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { API_BASE } from './api.config';
import {
  BankPaymentInput,
  MerchantBankDetails,
  OrderLine,
  OrderStatus,
  StoreOrder,
} from './shop.types';

const STATUS_FLOW: OrderStatus[] = ['placed', 'packing', 'shipped', 'delivered'];

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly ordersSignal = signal<StoreOrder[]>([]);
  private readonly loadingSignal = signal(false);

  readonly orders = this.ordersSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();

  readonly visibleOrders = computed(() => this.ordersSignal());

  readonly count = computed(() => this.visibleOrders().length);
  readonly activeCount = computed(
    () => this.visibleOrders().filter((order) => order.status !== 'delivered').length,
  );

  constructor() {
    // Refresh when auth session is restored or changed.
    queueMicrotask(() => {
      if (this.auth.isLoggedIn()) {
        void this.refresh();
      }
    });
  }

  async refresh(): Promise<void> {
    if (!this.auth.isLoggedIn()) {
      this.ordersSignal.set([]);
      return;
    }

    this.loadingSignal.set(true);
    try {
      const result = await firstValueFrom(
        this.http.get<{ orders: StoreOrder[] }>(`${API_BASE}/orders`, {
          headers: this.auth.authHeaders(),
        }),
      );
      this.ordersSignal.set(result.orders ?? []);
    } catch {
      // Keep existing list if refresh fails mid-session.
    } finally {
      this.loadingSignal.set(false);
    }
  }

  async getMerchantBank(): Promise<MerchantBankDetails> {
    const result = await firstValueFrom(
      this.http.get<{ merchant: MerchantBankDetails }>(`${API_BASE}/payments/bank`, {
        headers: this.auth.authHeaders(),
      }),
    );
    return result.merchant;
  }

  async createOrder(input: {
    items: OrderLine[];
    bankPayment: BankPaymentInput;
  }): Promise<StoreOrder> {
    const result = await firstValueFrom(
      this.http.post<{ order: StoreOrder }>(
        `${API_BASE}/orders`,
        {
          items: input.items,
          payMethod: 'bank',
          bankPayment: input.bankPayment,
        },
        { headers: this.auth.authHeaders() },
      ),
    );

    const order = result.order;
    this.ordersSignal.update((orders) => [order, ...orders.filter((entry) => entry.id !== order.id)]);
    return order;
  }

  async setStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    if (!this.auth.isAdmin()) {
      return false;
    }

    const result = await firstValueFrom(
      this.http.patch<{ changed: boolean; order: StoreOrder }>(
        `${API_BASE}/orders/${orderId}/status`,
        { status },
        { headers: this.auth.authHeaders() },
      ),
    );

    this.ordersSignal.update((orders) =>
      orders.map((order) => (order.id === orderId ? result.order : order)),
    );
    return result.changed;
  }

  async advanceStatus(orderId: string): Promise<boolean> {
    if (!this.auth.isAdmin()) {
      return false;
    }

    const result = await firstValueFrom(
      this.http.post<{ changed: boolean; order: StoreOrder }>(
        `${API_BASE}/orders/${orderId}/advance`,
        {},
        { headers: this.auth.authHeaders() },
      ),
    );

    this.ordersSignal.update((orders) =>
      orders.map((order) => (order.id === orderId ? result.order : order)),
    );
    return result.changed;
  }

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'placed':
        return 'Order placed';
      case 'packing':
        return 'Packing';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
    }
  }

  nextStatus(status: OrderStatus): OrderStatus {
    const index = STATUS_FLOW.indexOf(status);
    return STATUS_FLOW[Math.min(index + 1, STATUS_FLOW.length - 1)];
  }
}
