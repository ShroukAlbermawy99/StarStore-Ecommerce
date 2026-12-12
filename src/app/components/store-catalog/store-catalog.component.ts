import { Component, computed, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export type CatalogCategory =
  | 'all'
  | 'toys'
  | 'games'
  | 'services'
  | 'stories';

export interface CatalogCategoryOption {
  id: CatalogCategory;
  label: string;
}

export interface CatalogProduct {
  id: string;
  title: string;
  categories: Exclude<CatalogCategory, 'all'>[];
  categoryLabel: string;
  imageSrc: string;
  imageAlt: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-store-catalog',
  standalone: true,
  templateUrl: './store-catalog.component.html',
  styleUrl: './store-catalog.component.css',
})
export class StoreCatalogComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly activeCategory = signal<CatalogCategory>('all');

  readonly products: CatalogProduct[] = [
    {
      id: 'robo-kit',
      title: 'Build & Code Robot Kit',
      categories: ['toys'],
      categoryLabel: 'Toys & Tools, STEM',
      imageSrc: '/catalog/robot.jpg',
      imageAlt: 'Kids STEM coding robot kit',
      priceBefore: '$49.99',
      priceAfter: '$34.99',
    },
    {
      id: 'stargems',
      title: '2,500 StarGems Bundle',
      categories: ['games'],
      categoryLabel: 'Game Loot, Instant Delivery',
      imageSrc: '/catalog/gems.jpg',
      imageAlt: 'StarGems digital currency pack',
      priceBefore: '$14.99',
      priceAfter: '$9.99',
    },
    {
      id: 'blaster',
      title: 'Turbo Foam Blaster',
      categories: ['toys'],
      categoryLabel: 'Toys & Tools, Outdoor Play',
      imageSrc: '/catalog/blaster.jpg',
      imageAlt: 'Kids foam dart blaster toy',
      priceBefore: '$29.99',
      priceAfter: '$22.49',
    },
    {
      id: 'lab-box',
      title: 'Crystal Lab Adventure Kit',
      categories: ['toys', 'services'],
      categoryLabel: 'Toys & Tools, Doorstep Kit',
      imageSrc: '/catalog/lab.jpg',
      imageAlt: 'Kids science crystal lab kit',
      priceBefore: '$39.99',
      priceAfter: '$27.99',
    },
    {
      id: 'robo-fox',
      title: 'Robo-Fox Season 1',
      categories: ['stories'],
      categoryLabel: 'Stories & Series, Stream + Keep',
      imageSrc: '/catalog/series.jpg',
      imageAlt: 'Robo-Fox kids adventure series',
      priceBefore: '$12.99',
      priceAfter: '$6.99',
    },
    {
      id: 'birthday',
      title: 'Custom Birthday Shoutout',
      categories: ['services'],
      categoryLabel: 'Kids Services, Personalized',
      imageSrc: '/catalog/birthday.jpg',
      imageAlt: 'Personalized birthday video surprise',
      priceBefore: '$24.99',
      priceAfter: '$18.99',
    },
  ];

  readonly categoryOptions = computed<CatalogCategoryOption[]>(() => [
    { id: 'all', label: 'All' },
    { id: 'toys', label: 'Toys & Tools' },
    { id: 'games', label: 'Game Loot' },
    { id: 'services', label: 'Surprise Services' },
    { id: 'stories', label: 'Stories & Series' },
  ]);

  readonly categoryCounts = computed(() => {
    const counts: Record<CatalogCategory, number> = {
      all: this.products.length,
      toys: 0,
      games: 0,
      services: 0,
      stories: 0,
    };

    for (const product of this.products) {
      for (const category of product.categories) {
        counts[category] += 1;
      }
    }

    return counts;
  });

  readonly filteredProducts = computed(() => {
    const active = this.activeCategory();
    if (active === 'all') {
      return this.products;
    }
    return this.products.filter((product) => product.categories.includes(active));
  });

  selectCategory(category: CatalogCategory): void {
    this.activeCategory.set(category);
  }

  private toShopItem(product: CatalogProduct) {
    return {
      id: product.id,
      title: product.title,
      imageSrc: product.imageSrc,
      imageAlt: product.imageAlt,
      priceBefore: product.priceBefore,
      priceAfter: product.priceAfter,
      tag: product.categoryLabel,
    };
  }

  buyProduct(product: CatalogProduct, event?: Event): void {
    this.buyService.buy(this.toShopItem(product), event);
  }

  addToCart(product: CatalogProduct, event?: Event): void {
    this.cartService.add(this.toShopItem(product), event);
  }
}
