import { Directive, input } from '@angular/core';

/** Marks a block for home-page scroll reveal (observed by HomePageComponent). */
@Directive({
  selector: '[ssReveal]',
  standalone: true,
  host: {
    class: 'ss-reveal',
    '[attr.data-from]': 'from()',
  },
})
export class ScrollRevealDirective {
  readonly from = input<'up' | 'left' | 'right' | 'scale'>('up');
}
