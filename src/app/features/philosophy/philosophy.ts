import { Component } from '@angular/core';

interface Principle {
  number: string;
  title: string;
  desc: string;
  delay: number;
}

const PRINCIPLES: Principle[] = [
  {
    number: '01',
    title: 'Aesthetic Integrity',
    desc: 'Every pixel, every color token, every interaction is intentional. Nothing is arbitrary.',
    delay: 0,
  },
  {
    number: '02',
    title: 'Calm Futurism',
    desc: 'Technology should feel like a meditation, not a battle. Soft periwinkle over harsh neon.',
    delay: 100,
  },
  {
    number: '03',
    title: 'Memory Safety',
    desc: 'Rust-backed, race-safe, zero-compromise architecture. Safety is not optional.',
    delay: 200,
  },
  {
    number: '04',
    title: 'Spiritual Symbolism',
    desc: 'Vedic archetypes — Harihara, Brahma, Vishnu, Shiva — woven into design language.',
    delay: 300,
  },
];

@Component({
  selector: 'app-philosophy',
  templateUrl: './philosophy.html',
})
export class PhilosophyComponent {
  protected readonly principles = PRINCIPLES;
}
