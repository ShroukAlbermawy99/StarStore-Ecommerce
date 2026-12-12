import { Component } from '@angular/core';

@Component({
  selector: 'app-vip-support',
  standalone: true,
  templateUrl: './vip-support.component.html',
  styleUrl: './vip-support.component.css',
})
export class VipSupportComponent {
  readonly helperActions = [
    'Pick a birthday surprise',
    'Find toys by age',
    'Unlock VIP deals',
    'Track doorstep gifts',
  ];

  readonly features = [
    { before: 'It is ', highlight: 'FREE', after: ' for VIP kids club members' },
    { before: 'Built for ', highlight: 'kids first', after: ', clear for parents' },
    { before: 'We help ', highlight: 'FOR YOU', after: ' with picks, gifts & savings*' },
  ];
}
