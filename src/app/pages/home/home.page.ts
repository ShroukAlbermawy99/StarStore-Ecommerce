import { afterNextRender, Component, DestroyRef, inject } from '@angular/core';
import { PriceBusterHeroComponent } from '../../components/price-buster-hero/price-buster-hero.component';
import { StoreShowcaseComponent } from '../../components/store-showcase/store-showcase.component';
import { StoreCatalogComponent } from '../../components/store-catalog/store-catalog.component';
import { SelectedItemsComponent } from '../../components/selected-items/selected-items.component';
import { VipSupportComponent } from '../../components/vip-support/vip-support.component';
import { SponsoredSpotlightComponent } from '../../components/sponsored-spotlight/sponsored-spotlight.component';
import { KidsVideosComponent } from '../../components/kids-videos/kids-videos.component';
import { ToyMarqueeComponent } from '../../components/toy-marquee/toy-marquee.component';
import { MovieDuoComponent } from '../../components/movie-duo/movie-duo.component';
import { KeepsakesCollectionComponent } from '../../components/keepsakes-collection/keepsakes-collection.component';
import { StoreFeaturesComponent } from '../../components/store-features/store-features.component';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    PriceBusterHeroComponent,
    StoreShowcaseComponent,
    StoreCatalogComponent,
    SelectedItemsComponent,
    VipSupportComponent,
    SponsoredSpotlightComponent,
    KidsVideosComponent,
    ToyMarqueeComponent,
    MovieDuoComponent,
    KeepsakesCollectionComponent,
    StoreFeaturesComponent,
    ScrollRevealDirective,
  ],
  templateUrl: './home.page.html',
})
export class HomePageComponent {
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>('.ss-reveal'));
      if (!nodes.length) {
        return;
      }

      const smallMq = window.matchMedia('(max-width: 700px)');
      const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

      const showAll = () => {
        for (const node of nodes) {
          node.classList.add('ss-reveal--in');
          delete node.dataset['scroll'];
        }
      };

      // Small media: no reveal animation (keeps 3D carousel stable).
      if (smallMq.matches || reduceMq.matches) {
        showAll();
      }

      let ticking = false;

      const syncReveals = () => {
        if (smallMq.matches || reduceMq.matches) {
          showAll();
          ticking = false;
          return;
        }

        const viewH = window.innerHeight;
        const enterLine = viewH * 0.88;
        const exitLine = viewH * 0.1;

        for (const node of nodes) {
          const rect = node.getBoundingClientRect();
          const inView = rect.top < enterLine && rect.bottom > exitLine;

          if (inView) {
            node.classList.add('ss-reveal--in');
          } else {
            // Park off-screen in the direction the section will re-enter from.
            node.dataset['scroll'] = rect.top >= enterLine ? 'down' : 'up';
            node.classList.remove('ss-reveal--in');
          }
        }
        ticking = false;
      };

      const onScrollOrResize = () => {
        if (ticking) {
          return;
        }
        ticking = true;
        requestAnimationFrame(syncReveals);
      };

      syncReveals();
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize);
      smallMq.addEventListener('change', syncReveals);

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScrollOrResize);
        window.removeEventListener('resize', onScrollOrResize);
        smallMq.removeEventListener('change', syncReveals);
      });
    });
  }
}
