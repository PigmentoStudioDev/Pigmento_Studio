import { describe, expect, it } from 'vitest';
import { getHomeTestimonials } from './testimonials';

const KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const t = Object.assign((key: string) => key, {
  has: (key: string) => KEYS.some((k) => key === `items.${k}.quote`),
});

describe('getHomeTestimonials', () => {
  /** En tira caben todas: la home lleva las seis, en su orden. */
  it('la home lleva las seis citas, en su orden', () => {
    const { testimonials } = getHomeTestimonials(t);

    expect(testimonials.map((item) => item.quote)).toEqual(KEYS.map((k) => `items.${k}.quote`));
  });
});
