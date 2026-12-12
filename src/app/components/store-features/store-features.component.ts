import { Component } from '@angular/core';

export interface StoreFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-store-features',
  standalone: true,
  templateUrl: './store-features.component.html',
  styleUrl: './store-features.component.css',
})
export class StoreFeaturesComponent {
  readonly collageImages = [
    { src: '/catalog/keepsake-hoodie.jpg', alt: 'Name hoodie keepsake' },
    { src: '/catalog/keepsake-story.jpg', alt: 'Hero storybook keepsake' },
    { src: '/catalog/robot.jpg', alt: 'STEM robot toy' },
    { src: '/catalog/duo-1.jpg', alt: 'Kids movie still' },
    { src: '/catalog/keepsake-room.jpg', alt: 'Glow name night light' },
    { src: '/catalog/blaster.jpg', alt: 'Foam blaster toy' },
  ];

  readonly features: StoreFeature[] = [
    {
      id: 'vip',
      title: 'VIP Kids Club Discounts',
      description: 'Subscribers unlock extra savings on toys, loot, movies, and keepsakes.',
      icon: '★',
    },
    {
      id: 'safe',
      title: 'Parent-Safe Checkout',
      description: 'Clear age labels, secure payments, and gift-ready order summaries.',
      icon: '✓',
    },
    {
      id: 'fast',
      title: 'Fast Digital Delivery',
      description: 'Game loot, shoutouts, and digital cards arrive instantly after purchase.',
      icon: '⚡',
    },
    {
      id: 'custom',
      title: 'Personalized Keepsakes',
      description: 'Name gear, hero story covers, and glow room decor made for your child.',
      icon: '♥',
    },
    {
      id: 'stories',
      title: 'Stories & Series Hub',
      description: 'Kid-approved movies and series packs ready to stream or keep.',
      icon: '▶',
    },
    {
      id: 'doorstep',
      title: 'Doorstep Surprises',
      description: 'Science kits and birthday wow moments shipped right to your home.',
      icon: '⌂',
    },
    {
      id: 'support',
      title: 'Friendly Family Support',
      description: 'Help picking ages, gifts, and VIP deals whenever parents need it.',
      icon: '?',
    },
    {
      id: 'updates',
      title: 'Festival Price Busting',
      description: 'Fresh deals and limited bundles keep the Price Buster energy going.',
      icon: '✦',
    },
  ];

  readonly tickerItems = [
    'Name Hoodies',
    'Star Signatures',
    'Hero Storybooks',
    'Glow Name Signs',
    'Video Shoutouts',
    'Collector Cards',
    'Character Voices',
    'Gift Wrap Notes',
    'Name Hoodies',
    'Star Signatures',
    'Hero Storybooks',
    'Glow Name Signs',
  ];
}
