import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface KeepsakeItem {
  id: string;
  title: string;
  blurb: string;
  imageSrc: string;
  imageAlt: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-keepsakes-collection',
  standalone: true,
  templateUrl: './keepsakes-collection.component.html',
  styleUrl: './keepsakes-collection.component.css',
})
export class KeepsakesCollectionComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly selectedId = signal<string | null>(null);

  readonly items: KeepsakeItem[] = [
    {
      id: 'hoodie',
      title: 'Name & Avatar Hoodie',
      blurb: 'Soft hoodie printed with your child’s name, cartoon avatar, and birth year.',
      imageSrc: '/catalog/keepsake-hoodie.jpg',
      imageAlt: 'Personalized kids name and avatar hoodie',
      priceBefore: '$44.99',
      priceAfter: '$29.99',
    },
    {
      id: 'room',
      title: 'Glow Name Night Light',
      blurb: 'Bedroom name plaque that glows softly with their favorite story-world colors.',
      imageSrc: '/catalog/keepsake-room.jpg',
      imageAlt: 'Personalized glowing kids bedroom name plaque',
      priceBefore: '$32.99',
      priceAfter: '$21.99',
    },
    {
      id: 'story',
      title: 'Hero Storybook Cover',
      blurb: 'Custom comic-style cover where your child is the main hero with a sidekick pet.',
      imageSrc: '/catalog/keepsake-story.jpg',
      imageAlt: 'Custom kids adventure storybook cover',
      priceBefore: '$27.99',
      priceAfter: '$18.99',
    },
    {
      id: 'school',
      title: 'School Star Gear Set',
      blurb: 'Water bottle, lunchbox, and notebook with name badges for school and hobbies.',
      imageSrc: '/catalog/keepsake-school.jpg',
      imageAlt: 'Personalized kids school gear set',
      priceBefore: '$36.99',
      priceAfter: '$24.99',
    },
  ];

  readonly selectedItem = computed(() => {
    const id = this.selectedId();
    return this.items.find((item) => item.id === id) ?? null;
  });

  openLightbox(id: string): void {
    this.selectedId.set(id);
  }

  closeLightbox(): void {
    this.selectedId.set(null);
  }

  private toShopItem(item: KeepsakeItem) {
    return {
      id: item.id,
      title: item.title,
      imageSrc: item.imageSrc,
      imageAlt: item.imageAlt,
      priceBefore: item.priceBefore,
      priceAfter: item.priceAfter,
      tag: 'Personalized keepsake',
    };
  }

  buyItem(item: KeepsakeItem, event?: Event): void {
    this.buyService.buy(this.toShopItem(item), event);
  }

  addToCart(item: KeepsakeItem, event?: Event): void {
    this.cartService.add(this.toShopItem(item), event);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedId()) {
      this.closeLightbox();
    }
  }
}
