import {
  afterNextRender,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { BuyService } from '../../services/buy.service';
import { CartService } from '../../services/cart.service';

export interface DuoMovie {
  id: string;
  title: string;
  subtitle: string;
  age: string;
  runtime: string;
  imageSrc: string;
  accentClass: string;
  priceBefore: string;
  priceAfter: string;
}

export interface MoviePair {
  id: string;
  left: DuoMovie;
  right: DuoMovie;
}

@Component({
  selector: 'app-movie-duo',
  standalone: true,
  templateUrl: './movie-duo.component.html',
  styleUrl: './movie-duo.component.css',
})
export class MovieDuoComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly buyService = inject(BuyService);
  private readonly cartService = inject(CartService);

  readonly pairIndex = signal(0);
  readonly animating = signal(true);
  readonly phase = signal<'enter' | 'exit' | 'idle'>('enter');
  readonly animKey = signal(0);

  private timers: ReturnType<typeof setTimeout>[] = [];

  readonly pairs: MoviePair[] = [
    {
      id: 'pair-1',
      left: {
        id: 'robo-fox',
        title: 'Robo-Fox: Star Trail',
        subtitle: 'A brave fox bot races across the night sky to save Story World.',
        age: 'Ages 5–10',
        runtime: '78 min',
        imageSrc: '/catalog/duo-1.jpg?v=3',
        accentClass: 'panel--ember',
        priceBefore: '$6.99',
        priceAfter: '$3.99',
      },
      right: {
        id: 'ocean-quest',
        title: 'Coral Kids Ocean Quest',
        subtitle: 'Friendly sea pals help a young explorer find the Singing Shell.',
        age: 'Ages 4–8',
        runtime: '64 min',
        imageSrc: '/catalog/duo-2.jpg?v=3',
        accentClass: 'panel--violet',
        priceBefore: '$5.99',
        priceAfter: '$2.99',
      },
    },
    {
      id: 'pair-2',
      left: {
        id: 'balloon-castle',
        title: 'Balloon Castle Birthday',
        subtitle: 'A magical party adventure packed with laughs, songs, and surprises.',
        age: 'Ages 3–7',
        runtime: '52 min',
        imageSrc: '/catalog/duo-3.jpg?v=3',
        accentClass: 'panel--rose',
        priceBefore: '$5.99',
        priceAfter: '$2.49',
      },
      right: {
        id: 'jungle-trail',
        title: 'Jungle Treasure Trail',
        subtitle: 'Cute explorer animals race through glowing vines to find lost gems.',
        age: 'Ages 4–9',
        runtime: '70 min',
        imageSrc: '/catalog/duo-4.jpg?v=3',
        accentClass: 'panel--jade',
        priceBefore: '$6.49',
        priceAfter: '$3.49',
      },
    },
  ];

  readonly currentPair = computed(() => this.pairs[this.pairIndex()]);

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimers());

    // First load only: both movies slide in once, then stay until the circle is clicked.
    afterNextRender(() => {
      this.queue(() => {
        this.phase.set('idle');
        this.animating.set(false);
      }, 900);
    });
  }

  private toShopItem(movie: DuoMovie) {
    return {
      id: movie.id,
      title: movie.title,
      imageSrc: movie.imageSrc,
      imageAlt: movie.title,
      priceBefore: movie.priceBefore,
      priceAfter: movie.priceAfter,
      tag: `${movie.age} · ${movie.runtime}`,
    };
  }

  buyMovie(movie: DuoMovie, event?: Event): void {
    this.buyService.buy(this.toShopItem(movie), event);
  }

  addToCart(movie: DuoMovie, event?: Event): void {
    this.cartService.add(this.toShopItem(movie), event);
  }

  swapPair(): void {
    if (this.animating()) {
      return;
    }

    this.clearTimers();
    this.animating.set(true);
    this.phase.set('exit');

    this.queue(() => {
      this.pairIndex.update((index) => (index + 1) % this.pairs.length);
      this.animKey.update((key) => key + 1);
      this.phase.set('enter');

      this.queue(() => {
        this.phase.set('idle');
        this.animating.set(false);
      }, 900);
    }, 520);
  }

  private queue(fn: () => void, delay: number): void {
    this.timers.push(setTimeout(fn, delay));
  }

  private clearTimers(): void {
    for (const timer of this.timers) {
      clearTimeout(timer);
    }
    this.timers = [];
  }
}
