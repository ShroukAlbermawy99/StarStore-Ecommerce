import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';
import { formatMoney, parsePriceCents } from '../../services/shop.types';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.css',
})
export class CartPageComponent {
  private readonly buyService = inject(BuyService);
  readonly cart = inject(CartService);

  lineTotal(priceAfter: string, qty: number): string {
    return formatMoney(parsePriceCents(priceAfter) * qty);
  }

  checkout(): void {
    this.buyService.checkoutCart();
  }
}
