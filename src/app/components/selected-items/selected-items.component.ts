import { Component, inject } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface SelectedItem {
  id: string;
  label: string;
  imageSrc: string;
  imageAlt: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-selected-items',
  standalone: true,
  templateUrl: './selected-items.component.html',
  styleUrl: './selected-items.component.css',
})
export class SelectedItemsComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly items: SelectedItem[] = [
    {
      id: 'robot',
      label: 'STEM Robot Kit',
      imageSrc: '/selected/robot.jpg?v=2',
      imageAlt: 'Kids STEM robot toy',
      priceBefore: '$49.99',
      priceAfter: '$34.99',
    },
    {
      id: 'gems',
      label: 'StarGems Pack',
      imageSrc: '/selected/gems.jpg?v=2',
      imageAlt: 'Kids game gem currency pack',
      priceBefore: '$14.99',
      priceAfter: '$9.99',
    },
    {
      id: 'blaster',
      label: 'Turbo Blaster',
      imageSrc: '/selected/blaster.jpg?v=2',
      imageAlt: 'Kids foam dart blaster',
      priceBefore: '$29.99',
      priceAfter: '$22.49',
    },
    {
      id: 'birthday',
      label: 'Birthday Shoutout',
      imageSrc: '/selected/birthday.jpg?v=2',
      imageAlt: 'Personalized birthday surprise gift',
      priceBefore: '$24.99',
      priceAfter: '$18.99',
    },
  ];

  private toShopItem(item: SelectedItem) {
    return {
      id: item.id,
      title: item.label,
      imageSrc: item.imageSrc,
      imageAlt: item.imageAlt,
      priceBefore: item.priceBefore,
      priceAfter: item.priceAfter,
      tag: 'Selected for you',
    };
  }

  buyItem(item: SelectedItem, event?: Event): void {
    this.buyService.buy(this.toShopItem(item), event);
  }

  addToCart(item: SelectedItem, event?: Event): void {
    this.cartService.add(this.toShopItem(item), event);
  }
}
