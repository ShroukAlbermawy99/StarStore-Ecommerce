import { Component, HostListener, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-sponsored-spotlight',
  standalone: true,
  templateUrl: './sponsored-spotlight.component.html',
  styleUrl: './sponsored-spotlight.component.css',
})
export class SponsoredSpotlightComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly open = signal(false);

  readonly sponsored = {
    id: 'stargems-sponsored',
    title: '2,500 StarGems Bundle',
    tag: 'Sponsored · Game Loot',
    blurb:
      'Instant gems for kids’ favorite games — tap the circle to see how fast it unlocks, then grab the Price Buster deal.',
    priceBefore: '$14.99',
    priceAfter: '$9.99',
    thumbSrc: '/sponsored/circle.jpg?v=4',
  };

  openPanel(): void {
    this.open.set(true);
  }

  closePanel(): void {
    this.open.set(false);
  }

  private toShopItem() {
    return {
      id: this.sponsored.id,
      title: this.sponsored.title,
      imageSrc: this.sponsored.thumbSrc,
      imageAlt: this.sponsored.title,
      priceBefore: this.sponsored.priceBefore,
      priceAfter: this.sponsored.priceAfter,
      tag: this.sponsored.tag,
    };
  }

  buySponsored(event?: Event): void {
    this.buyService.buy(this.toShopItem(), event);
  }

  addToCart(event?: Event): void {
    this.cartService.add(this.toShopItem(), event);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.closePanel();
    }
  }
}
