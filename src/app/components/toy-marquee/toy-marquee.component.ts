import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface MarqueeToy {
  id: string;
  title: string;
  blurb: string;
  imageSrc: string;
  imageAlt: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-toy-marquee',
  standalone: true,
  templateUrl: './toy-marquee.component.html',
  styleUrl: './toy-marquee.component.css',
})
export class ToyMarqueeComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly selectedId = signal<string | null>(null);
  readonly paused = signal(false);

  readonly toys: MarqueeToy[] = [
    {
      id: 'robot',
      title: 'Code Robot',
      blurb: 'Build, code, and race a friendly STEM robot made for curious kids.',
      imageSrc: '/catalog/robot.jpg',
      imageAlt: 'Kids STEM coding robot toy',
      priceBefore: '$49.99',
      priceAfter: '$34.99',
    },
    {
      id: 'blocks',
      title: 'Build Blocks',
      blurb: 'Bright stacking fun that sparks creativity and fine-motor skills.',
      imageSrc: '/catalog/blocks.jpg',
      imageAlt: 'Colorful kids building blocks',
      priceBefore: '$24.99',
      priceAfter: '$16.99',
    },
    {
      id: 'blaster',
      title: 'Foam Blaster',
      blurb: 'Safe outdoor action play with soft foam darts and big energy.',
      imageSrc: '/catalog/blaster.jpg',
      imageAlt: 'Kids foam dart blaster',
      priceBefore: '$29.99',
      priceAfter: '$22.49',
    },
    {
      id: 'dino',
      title: 'Plush Dino',
      blurb: 'A soft snuggle buddy for bedtime stories and daytime adventures.',
      imageSrc: '/catalog/dino.jpg',
      imageAlt: 'Cute plush dinosaur toy',
      priceBefore: '$19.99',
      priceAfter: '$12.99',
    },
    {
      id: 'train',
      title: 'Rainbow Train',
      blurb: 'Choo-choo through colorful tracks with a classic wooden train set.',
      imageSrc: '/catalog/train.jpg',
      imageAlt: 'Wooden rainbow train toy set',
      priceBefore: '$34.99',
      priceAfter: '$24.99',
    },
    {
      id: 'lab',
      title: 'Crystal Lab',
      blurb: 'Grow sparkly crystals at home with a doorstep science surprise kit.',
      imageSrc: '/catalog/lab.jpg',
      imageAlt: 'Kids science crystal lab kit',
      priceBefore: '$39.99',
      priceAfter: '$27.99',
    },
    {
      id: 'wand',
      title: 'Magic Wand',
      blurb: 'Dress-up magic for pretend play, parties, and princess adventures.',
      imageSrc: '/catalog/wand.jpg',
      imageAlt: 'Kids magic wand and crown set',
      priceBefore: '$18.99',
      priceAfter: '$11.99',
    },
    {
      id: 'gems',
      title: 'StarGems Pack',
      blurb: 'Instant game loot kids love — unlock gems in a flash.',
      imageSrc: '/catalog/gems.jpg',
      imageAlt: 'Kids game StarGems loot pack',
      priceBefore: '$14.99',
      priceAfter: '$9.99',
    },
  ];

  readonly ringCount = this.toys.length;
  readonly stepDeg = 360 / this.ringCount;

  readonly selectedToy = computed(() => {
    const id = this.selectedId();
    return this.toys.find((toy) => toy.id === id) ?? null;
  });

  cardTransform(index: number): string {
    const angle = index * this.stepDeg;
    return `rotateY(${angle}deg) translateZ(var(--ring-radius))`;
  }

  openLightbox(toy: MarqueeToy, event: Event): void {
    event.stopPropagation();
    this.selectedId.set(toy.id);
  }

  closeLightbox(): void {
    this.selectedId.set(null);
  }

  private toShopItem(toy: MarqueeToy) {
    return {
      id: toy.id,
      title: toy.title,
      imageSrc: toy.imageSrc,
      imageAlt: toy.imageAlt,
      priceBefore: toy.priceBefore,
      priceAfter: toy.priceAfter,
      tag: 'Toy collection',
    };
  }

  buyToy(toy: MarqueeToy, event?: Event): void {
    this.buyService.buy(this.toShopItem(toy), event);
  }

  addToCart(toy: MarqueeToy, event?: Event): void {
    this.cartService.add(this.toShopItem(toy), event);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedId()) {
      this.closeLightbox();
    }
  }
}
