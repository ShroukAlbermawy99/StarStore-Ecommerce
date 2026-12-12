import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly orders = inject(OrderService);
  readonly vipActive = signal(false);

  toggleVip(): void {
    this.vipActive.update((v) => !v);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.orders.refresh();
    void this.router.navigate(['/']);
  }

  scrollToSection(event: Event, sectionId: string): void {
    event.preventDefault();
    event.stopPropagation();

    const run = () => this.scrollToTarget(sectionId);

    if (this.router.url === '/' || this.router.url.startsWith('/#')) {
      run();
      return;
    }

    void this.router.navigate(['/']).then(() => {
      window.setTimeout(run, 120);
    });
  }

  private scrollToTarget(sectionId: string): void {
    const target = document.getElementById(sectionId);
    if (!target) {
      return;
    }

    // Scroll-reveal wrappers use transforms; clear them first so position math is exact.
    const reveal = target.closest('.ss-reveal') as HTMLElement | null;
    if (reveal && !reveal.classList.contains('ss-reveal--in')) {
      const previousTransition = reveal.style.transition;
      reveal.style.transition = 'none';
      reveal.classList.add('ss-reveal--in');
      void reveal.offsetHeight;
      reveal.style.transition = previousTransition;
    }

    const navHeight = Math.ceil(this.host.nativeElement.getBoundingClientRect().height);
    const gap = 12;
    const top =
      target.getBoundingClientRect().top + window.scrollY - navHeight - gap;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: 'smooth',
    });

    // Re-assert after smooth scroll starts (layout can settle after images/fonts).
    window.setTimeout(() => {
      const corrected =
        target.getBoundingClientRect().top + window.scrollY - navHeight - gap;
      if (Math.abs(corrected - window.scrollY) > 8) {
        window.scrollTo({ top: Math.max(0, corrected), behavior: 'auto' });
      }
    }, 400);
  }
}
