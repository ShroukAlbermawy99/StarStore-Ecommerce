import { Injectable, computed, signal } from '@angular/core';
import {
  CartLine,
  ShopItem,
  formatMoney,
  parsePriceCents,
} from './shop.types';

const CART_KEY = 'starstore-cart-v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly linesSignal = signal<CartLine[]>(this.readCart());

  readonly lines = this.linesSignal.asReadonly();
  readonly count = computed(() =>
    this.linesSignal().reduce((sum, line) => sum + line.qty, 0),
  );
  readonly totalCents = computed(() =>
    this.linesSignal().reduce(
      (sum, line) => sum + parsePriceCents(line.priceAfter) * line.qty,
      0,
    ),
  );
  readonly totalLabel = computed(() => formatMoney(this.totalCents()));
  readonly isEmpty = computed(() => this.linesSignal().length === 0);

  add(item: ShopItem, event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();

    this.linesSignal.update((lines) => {
      const existing = lines.find((line) => line.id === item.id);
      if (existing) {
        return lines.map((line) =>
          line.id === item.id ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...lines, { ...item, qty: 1 }];
    });
    this.persist();
  }

  setQty(id: string, qty: number): void {
    const nextQty = Math.max(0, Math.floor(qty));
    this.linesSignal.update((lines) => {
      if (nextQty <= 0) {
        return lines.filter((line) => line.id !== id);
      }
      return lines.map((line) => (line.id === id ? { ...line, qty: nextQty } : line));
    });
    this.persist();
  }

  remove(id: string): void {
    this.linesSignal.update((lines) => lines.filter((line) => line.id !== id));
    this.persist();
  }

  clear(): void {
    this.linesSignal.set([]);
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(this.linesSignal()));
    } catch {
      // Ignore quota / private-mode failures in the demo store.
    }
  }

  private readCart(): CartLine[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as CartLine[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
