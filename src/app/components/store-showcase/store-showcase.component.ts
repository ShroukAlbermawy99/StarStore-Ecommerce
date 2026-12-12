import { Component, inject } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';
import { ShopItem } from '../../services/shop.types';

@Component({
  selector: 'app-store-showcase',
  standalone: true,
  templateUrl: './store-showcase.component.html',
  styleUrl: './store-showcase.component.css',
})
export class StoreShowcaseComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  private catalog: Record<'toys' | 'games' | 'stories', ShopItem> = {
    toys: {
      id: 'showcase-toys',
      title: 'Adventure Toys Bundle',
      imageSrc: '/showcase/card-toys.jpg',
      imageAlt: 'Kids adventure toys',
      priceBefore: '$39.99',
      priceAfter: '$27.99',
      tag: 'Showcase pick',
    },
    games: {
      id: 'showcase-games',
      title: 'StarGems Starter Pack',
      imageSrc: '/showcase/card-games.jpg',
      imageAlt: 'Kids game loot pack',
      priceBefore: '$14.99',
      priceAfter: '$9.99',
      tag: 'Showcase pick',
    },
    stories: {
      id: 'showcase-stories',
      title: 'Stories & Series Pass',
      imageSrc: '/showcase/card-stories.jpg',
      imageAlt: 'Kids stories and series',
      priceBefore: '$12.99',
      priceAfter: '$6.99',
      tag: 'Showcase pick',
    },
  };

  buyFeature(kind: 'toys' | 'games' | 'stories', event?: Event): void {
    this.buyService.buy(this.catalog[kind], event);
  }

  addToCart(kind: 'toys' | 'games' | 'stories', event?: Event): void {
    this.cartService.add(this.catalog[kind], event);
  }
}
