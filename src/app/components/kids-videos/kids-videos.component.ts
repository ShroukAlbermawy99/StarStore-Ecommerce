import { Component, computed, inject, signal } from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface KidsMovie {
  id: string;
  title: string;
  caption: string;
  age: string;
  runtime: string;
  badge: string;
  poster: string;
  src: string;
  priceBefore: string;
  priceAfter: string;
}

@Component({
  selector: 'app-kids-videos',
  standalone: true,
  templateUrl: './kids-videos.component.html',
  styleUrl: './kids-videos.component.css',
})
export class KidsVideosComponent {
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);
  private readonly offset = signal(0);

  readonly allVideos: KidsMovie[] = [
    {
      id: 'robo-fox',
      title: 'Robo-Fox: Star Trail',
      caption: 'A brave fox bot races across the night sky to save Story World.',
      age: 'Ages 5–10',
      runtime: '78 min',
      badge: 'Now Streaming',
      poster: '/videos/movie-robo-fox.jpg?v=2',
      src: 'https://assets.mixkit.co/videos/47176/47176-720.mp4',
      priceBefore: '$6.99',
      priceAfter: '$3.99',
    },
    {
      id: 'ocean-quest',
      title: 'Coral Kids Ocean Quest',
      caption: 'Friendly sea pals help a young explorer find the Singing Shell.',
      age: 'Ages 4–8',
      runtime: '64 min',
      badge: 'Family Favorite',
      poster: '/videos/movie-ocean.jpg?v=2',
      src: 'https://assets.mixkit.co/videos/12446/12446-720.mp4',
      priceBefore: '$5.99',
      priceAfter: '$2.99',
    },
    {
      id: 'birthday-castle',
      title: 'Balloon Castle Birthday',
      caption: 'A magical party adventure packed with laughs, songs, and surprises.',
      age: 'Ages 3–7',
      runtime: '52 min',
      badge: 'New Movie',
      poster: '/videos/movie-birthday.jpg?v=2',
      src: 'https://assets.mixkit.co/videos/47176/47176-720.mp4',
      priceBefore: '$5.99',
      priceAfter: '$2.49',
    },
  ];

  readonly videos = computed(() => {
    const start = this.offset();
    const list = this.allVideos;
    return [0, 1, 2].map((step) => list[(start + step) % list.length]);
  });

  readonly activeDot = computed(() => this.offset());

  prev(): void {
    this.offset.update((value) =>
      value === 0 ? this.allVideos.length - 1 : value - 1,
    );
  }

  next(): void {
    this.offset.update((value) => (value + 1) % this.allVideos.length);
  }

  goTo(index: number): void {
    this.offset.set(index);
  }

  private toShopItem(movie: KidsMovie) {
    return {
      id: movie.id,
      title: movie.title,
      imageSrc: movie.poster,
      imageAlt: movie.title,
      priceBefore: movie.priceBefore,
      priceAfter: movie.priceAfter,
      tag: `${movie.badge} · ${movie.runtime}`,
    };
  }

  buyMovie(movie: KidsMovie, event?: Event): void {
    this.buyService.buy(this.toShopItem(movie), event);
  }

  addToCart(movie: KidsMovie, event?: Event): void {
    this.cartService.add(this.toShopItem(movie), event);
  }
}
