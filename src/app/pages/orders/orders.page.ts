import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { OrderStatus, StoreOrder } from '../../services/shop.types';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './orders.page.html',
  styleUrl: './orders.page.css',
})
export class OrdersPageComponent {
  readonly auth = inject(AuthService);
  readonly orders = inject(OrderService);

  readonly steps: OrderStatus[] = ['placed', 'packing', 'shipped', 'delivered'];
  readonly statusDrafts = signal<Record<string, OrderStatus>>({});
  readonly notice = signal<string | null>(null);
  readonly busy = signal(false);

  readonly heading = computed(() =>
    this.auth.isAdmin() ? 'All store orders' : 'Your tracked orders',
  );

  readonly subtitle = computed(() => {
    if (this.auth.isAdmin()) {
      return 'Admin view — inspect every order and change its delivery state.';
    }
    return 'Customer view — follow the status of orders placed on your account.';
  });

  constructor() {
    void this.orders.refresh();
  }

  stepIndex(status: OrderStatus): number {
    return this.steps.indexOf(status);
  }

  draftStatus(order: StoreOrder): OrderStatus {
    return this.statusDrafts()[order.id] ?? order.status;
  }

  onDraftChange(orderId: string, status: OrderStatus): void {
    this.statusDrafts.update((drafts) => ({ ...drafts, [orderId]: status }));
  }

  async applyStatus(order: StoreOrder): Promise<void> {
    if (!this.auth.isAdmin()) {
      this.notice.set('Only admins can change order status.');
      return;
    }

    const next = this.draftStatus(order);
    this.busy.set(true);
    try {
      const ok = await this.orders.setStatus(order.id, next);
      this.notice.set(
        ok
          ? `Order ${order.id} updated to ${this.orders.statusLabel(next)}.`
          : `Order ${order.id} is already ${this.orders.statusLabel(next)}.`,
      );
    } catch {
      this.notice.set('Could not update order status. Check the API connection.');
    } finally {
      this.busy.set(false);
    }
  }

  async advance(order: StoreOrder): Promise<void> {
    if (!this.auth.isAdmin()) {
      this.notice.set('Only admins can change order status.');
      return;
    }

    this.busy.set(true);
    try {
      const ok = await this.orders.advanceStatus(order.id);
      if (ok) {
        const updated = this.orders.visibleOrders().find((entry) => entry.id === order.id);
        if (updated) {
          this.statusDrafts.update((drafts) => ({ ...drafts, [order.id]: updated.status }));
          this.notice.set(
            `Order ${order.id} moved to ${this.orders.statusLabel(updated.status)}.`,
          );
        }
      }
    } catch {
      this.notice.set('Could not advance order status. Check the API connection.');
    } finally {
      this.busy.set(false);
    }
  }
}
