import { Component, DestroyRef, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface SellableItem {
  id: string;
  title: string;
  tag: string;
  artClass: string;
  imageSrc: string;
  imageAlt: string;
  positionClass: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-price-buster-hero',
  standalone: true,
  templateUrl: './price-buster-hero.component.html',
  styleUrl: './price-buster-hero.component.css',
})
export class PriceBusterHeroComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly titleRevealed = signal(false);
  readonly subtitleRevealed = signal(false);
  readonly selectedItem = signal<string | null>(null);

  private titleTimer: ReturnType<typeof setTimeout> | null = null;
  private subtitleTimer: ReturnType<typeof setTimeout> | null = null;

  readonly items: SellableItem[] = [
    {
      id: 'robo-kit',
      title: 'Build & Code Robot Kit',
      tag: 'STEM Toy · Ages 8–12',
      artClass: 'art-stem',
      imageSrc: '/items/art-robo-kit.jpg?v=2',
      imageAlt: 'Kids STEM coding robot kit with tools and instructions',
      positionClass: 'item-pos-1',
      priceBefore: '$49.99',
      priceAfter: '$34.99',
    },
    {
      id: 'stargems',
      title: '2,500 StarGems Bundle',
      tag: 'Instant Digital Delivery',
      artClass: 'art-gaming',
      imageSrc: '/items/art-stargems.jpg?v=2',
      imageAlt: 'Premium StarGems digital currency gift card pack',
      positionClass: 'item-pos-2',
      priceBefore: '$14.99',
      priceAfter: '$9.99',
    },
    {
      id: 'blaster',
      title: 'Turbo Foam Blaster',
      tag: 'Outdoor Play · Ages 6+',
      artClass: 'art-action',
      imageSrc: '/items/art-blaster.jpg?v=2',
      imageAlt: 'Orange and blue foam dart blaster with darts',
      positionClass: 'item-pos-3',
      priceBefore: '$29.99',
      priceAfter: '$22.49',
    },
    {
      id: 'lab-box',
      title: 'Crystal Lab Adventure',
      tag: 'Ships in 1–2 Days',
      artClass: 'art-science',
      imageSrc: '/items/art-lab-box.jpg?v=2',
      imageAlt: 'Kids science crystal growing lab kit box with goggles',
      positionClass: 'item-pos-4',
      priceBefore: '$39.99',
      priceAfter: '$27.99',
    },
    {
      id: 'robo-fox',
      title: 'Robo-Fox Season 1',
      tag: 'Stream + Keep · 8 Eps',
      artClass: 'art-series',
      imageSrc: '/items/art-robo-fox.jpg?v=2',
      imageAlt: 'Robo-Fox kids adventure series season one box set',
      positionClass: 'item-pos-5',
      priceBefore: '$12.99',
      priceAfter: '$6.99',
    },
    {
      id: 'birthday',
      title: 'Custom Birthday',
      tag: 'Made in 24 Hours',
      artClass: 'art-birthday',
      imageSrc: '/items/art-birthday.jpg?v=2',
      imageAlt: 'Personalized kids birthday video surprise gift package',
      positionClass: 'item-pos-6',
      priceBefore: '$24.99',
      priceAfter: '$18.99',
    },
  ];

  constructor() {
    this.scheduleTitleReveal();
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  selectItem(id: string): void {
    this.selectedItem.update((current) => (current === id ? null : id));
  }

  private toShopItem(item: SellableItem) {
    return {
      id: item.id,
      title: item.title,
      imageSrc: item.imageSrc,
      imageAlt: item.imageAlt,
      priceBefore: item.priceBefore,
      priceAfter: item.priceAfter,
      tag: item.tag,
    };
  }

  buyItem(item: SellableItem, event: Event): void {
    this.buyService.buy(this.toShopItem(item), event);
  }

  addToCart(item: SellableItem, event: Event): void {
    this.cartService.add(this.toShopItem(item), event);
  }

  private scheduleTitleReveal(): void {
    this.titleTimer = setTimeout(() => this.titleRevealed.set(true), 280);
    this.subtitleTimer = setTimeout(() => this.subtitleRevealed.set(true), 520);
  }

  private clearTimers(): void {
    if (this.titleTimer) clearTimeout(this.titleTimer);
    if (this.subtitleTimer) clearTimeout(this.subtitleTimer);
    this.titleTimer = null;
    this.subtitleTimer = null;
  }
}
